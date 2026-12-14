package files

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"io"
	"io/fs"
	"mime"
	"net/http"
	"net/url"
	"os"
	"path"
	"strings"
	"sync"
	"time"

	"github.com/migadu/alps"
	"github.com/migadu/alps/provider"
	webdav "github.com/migadu/go-webdav"
	xwebdav "golang.org/x/net/webdav"
)

// Opening a file in a desktop Office application.
//
// Word, Excel and PowerPoint open a file from a WebDAV address handed to them
// in an ms-word: (ms-excel:, ms-powerpoint:) link, and save back to it. They
// cannot sign in to alps, so the address carries the access: a random code
// for one file of one user, held in this server's memory with that user's
// Files connection. Office talks WebDAV to /files/dav/<code>/<name>; alps
// reads and saves the file on the user's server, and keeps Office's lock.
//
// A save is refused when the file changed on the server since Office read
// it, by the server's ETag. Nextcloud keeps a file's ETag through saves less
// than about a second apart, so two saves that close are not told apart.
//
// Anyone with the address can read and save that one file until it expires:
// after linkIdle without a request, or linkMax after it was made.

const (
	linkIdle    = 4 * time.Hour
	linkMax     = 24 * time.Hour
	linksPerUse = 50 // most links one user holds; the oldest goes first
	davPrefix   = "/files/dav/"
	maxOfficeIO = 256 << 20
)

// officeApps maps an extension to the Office URI scheme that opens it.
var officeApps = map[string]string{
	"doc": "ms-word", "docx": "ms-word", "docm": "ms-word", "dot": "ms-word", "dotx": "ms-word", "rtf": "ms-word", "odt": "ms-word",
	"xls": "ms-excel", "xlsx": "ms-excel", "xlsm": "ms-excel", "xlt": "ms-excel", "xltx": "ms-excel", "ods": "ms-excel",
	"ppt": "ms-powerpoint", "pptx": "ms-powerpoint", "pptm": "ms-powerpoint", "pps": "ms-powerpoint", "ppsx": "ms-powerpoint", "odp": "ms-powerpoint",
}

func officeApp(name string) string {
	return officeApps[strings.ToLower(strings.TrimPrefix(path.Ext(name), "."))]
}

type officeLink struct {
	token   string
	user    string
	path    string // the file, below the user's folder
	name    string
	conn    alps.ResolvedDAVConnection
	created time.Time
	handler *xwebdav.Handler

	mu   sync.Mutex
	used time.Time
	// The version Office last read or saved through this link: a save is
	// refused when the file on the server is no longer that version.
	etag string
}

var (
	linksMu sync.Mutex
	links   = map[string]*officeLink{}
)

func (l *officeLink) expired(now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	return now.Sub(l.used) > linkIdle || now.Sub(l.created) > linkMax
}

// sweepLinks drops expired links, and a user's oldest beyond linksPerUse.
func sweepLinks(now time.Time) {
	perUser := map[string][]*officeLink{}
	for t, l := range links {
		if l.expired(now) {
			delete(links, t)
			continue
		}
		perUser[l.user] = append(perUser[l.user], l)
	}
	for _, ls := range perUser {
		for len(ls) > linksPerUse {
			oldest := 0
			for i, l := range ls {
				if l.created.Before(ls[oldest].created) {
					oldest = i
				}
			}
			delete(links, ls[oldest].token)
			ls = append(ls[:oldest], ls[oldest+1:]...)
		}
	}
}

func lookupLink(token string) *officeLink {
	now := time.Now()
	linksMu.Lock()
	defer linksMu.Unlock()
	l := links[token]
	if l == nil {
		return nil
	}
	if l.expired(now) {
		delete(links, token)
		return nil
	}
	l.mu.Lock()
	l.used = now
	l.mu.Unlock()
	return l
}

// handleOfficeLink makes a link for {"path": file}: answers {"url", "app"},
// url being the file's WebDAV address and app the URI scheme to open it with.
// The page puts the two together, since only it knows its own origin.
func handleOfficeLink(c *alps.Context) error {
	var req struct {
		Path string `json:"path"`
	}
	if err := c.BindJSON(&req); err != nil {
		return c.RespondBindError(err)
	}
	p, err := cleanPath(req.Path)
	if err != nil {
		return err
	}
	app := officeApp(p)
	if p == "/" || app == "" {
		return alps.NewHTTPError(http.StatusBadRequest, "not an Office file")
	}
	def := c.Server.DAVDefaultServer(provider.ServiceFiles, c.Session.Username())
	resolved, err := c.Session.ResolveDAVConnection(provider.ServiceFiles, def)
	if err != nil {
		return alps.NewHTTPError(http.StatusBadGateway, "files_connection_unreadable")
	}
	if resolved.Server == "" {
		return alps.NewHTTPError(http.StatusNotFound, "files_not_configured")
	}
	l := &officeLink{user: c.Session.Username(), path: p, name: path.Base(p), conn: resolved}
	// The file must be there, and be a file.
	dc, err := l.connect(alps.DAVClientLimits{ResponseBytes: 16 << 20, Timeout: 60 * time.Second})
	if err != nil {
		return err
	}
	fi, err := dc.cl.Stat(c.Request.Context(), dc.serverPath(p, false))
	if err != nil {
		return davError(err)
	}
	if fi.IsDir {
		return alps.NewHTTPError(http.StatusBadRequest, "not a file")
	}

	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return err
	}
	l.token = base64.RawURLEncoding.EncodeToString(b)
	l.created, l.used, l.etag = time.Now(), time.Now(), fi.ETag
	l.handler = &xwebdav.Handler{
		Prefix:     davPrefix + l.token,
		FileSystem: &officeFS{link: l},
		LockSystem: xwebdav.NewMemLS(),
	}
	linksMu.Lock()
	links[l.token] = l
	sweepLinks(time.Now())
	linksMu.Unlock()

	return c.JSON(http.StatusOK, map[string]string{
		"url": davPrefix + l.token + "/" + url.PathEscape(l.name),
		"app": app,
	})
}

// connect reaches the link's server as connect does a session's.
func (l *officeLink) connect(limits alps.DAVClientLimits) (*conn, error) {
	u, err := url.Parse(l.conn.Server)
	if err != nil {
		return nil, alps.NewHTTPError(http.StatusBadRequest, "files_invalid_server")
	}
	if !strings.HasSuffix(u.Path, "/") {
		u.Path += "/"
	}
	hc, err := alps.DAVHTTPClientWith(l.conn, limits)
	if err != nil {
		return nil, alps.NewHTTPError(http.StatusBadRequest, "files_invalid_server")
	}
	cl, err := webdav.NewClient(hc, u.String())
	if err != nil {
		return nil, err
	}
	return &conn{cl: cl, root: u}, nil
}

// handleOfficeDAV answers Office's WebDAV requests for a link. It needs no
// session: the code in the address is the access.
func handleOfficeDAV(c *alps.Context) error {
	w, r := c.Response, c.Request
	rest := strings.TrimPrefix(r.URL.Path, davPrefix)
	token, _, _ := strings.Cut(rest, "/")
	h := w.Header()
	// Office asks what the server can do before it opens or saves.
	h.Set("MS-Author-Via", "DAV")
	h.Set("Cache-Control", "no-store")
	if token == "" && r.Method == http.MethodOptions {
		h.Set("DAV", "1, 2")
		h.Set("Allow", "OPTIONS, PROPFIND")
		w.WriteHeader(http.StatusOK)
		return nil
	}
	l := lookupLink(token)
	if l == nil {
		http.Error(w, "This link has expired. Open the file again from alps.", http.StatusNotFound)
		return nil
	}
	// A save of a large file takes longer than the server's usual read timeout.
	rc := http.NewResponseController(w)
	_ = rc.SetReadDeadline(time.Now().Add(30 * time.Minute))
	_ = rc.SetWriteDeadline(time.Now().Add(30 * time.Minute))

	_, rel, _ := strings.Cut(rest, "/")
	if r.Method == http.MethodPut && (&officeFS{link: l}).isFile(rel) {
		// Refuse a save over a version Office did not read: someone else saved.
		dc, err := l.connect(alps.DAVClientLimits{ResponseBytes: 16 << 20, Timeout: 60 * time.Second})
		if err != nil {
			http.Error(w, "file server unavailable", http.StatusBadGateway)
			return nil
		}
		fi, err := dc.cl.Stat(r.Context(), dc.serverPath(l.path, false))
		l.mu.Lock()
		known := l.etag
		l.mu.Unlock()
		if err == nil && known != "" && fi.ETag != known {
			http.Error(w, "The file was changed by someone else since it was opened.", http.StatusPreconditionFailed)
			return nil
		}
	}
	l.handler.ServeHTTP(w, r)
	return nil
}

// officeFS is a folder holding the link's one file.
type officeFS struct {
	link *officeLink
}

func (f *officeFS) isFile(name string) bool {
	return strings.TrimPrefix(path.Clean("/"+name), "/") == f.link.name
}

func (f *officeFS) Mkdir(ctx context.Context, name string, perm os.FileMode) error {
	return os.ErrPermission
}

func (f *officeFS) RemoveAll(ctx context.Context, name string) error {
	return os.ErrPermission
}

func (f *officeFS) Rename(ctx context.Context, oldName, newName string) error {
	return os.ErrPermission
}

func (f *officeFS) Stat(ctx context.Context, name string) (os.FileInfo, error) {
	if path.Clean("/"+name) == "/" {
		return dirInfo{}, nil
	}
	if !f.isFile(name) {
		return nil, os.ErrNotExist
	}
	return f.statRemote(ctx)
}

func (f *officeFS) statRemote(ctx context.Context) (*fileInfo, error) {
	l := f.link
	dc, err := l.connect(alps.DAVClientLimits{ResponseBytes: 16 << 20, Timeout: 60 * time.Second})
	if err != nil {
		return nil, err
	}
	fi, err := dc.cl.Stat(ctx, dc.serverPath(l.path, false))
	if err != nil {
		var he *webdav.HTTPError
		if errors.As(err, &he) && he.Code == http.StatusNotFound {
			return nil, os.ErrNotExist
		}
		return nil, err
	}
	return &fileInfo{name: l.name, size: fi.Size, mod: fi.ModTime, etag: fi.ETag}, nil
}

func (f *officeFS) OpenFile(ctx context.Context, name string, flag int, perm os.FileMode) (xwebdav.File, error) {
	if path.Clean("/"+name) == "/" {
		if flag&(os.O_WRONLY|os.O_RDWR|os.O_CREATE|os.O_TRUNC) != 0 {
			return nil, os.ErrPermission
		}
		fi, err := f.statRemote(ctx)
		if err != nil {
			return nil, err
		}
		return &dirFile{entries: []os.FileInfo{fi}}, nil
	}
	if !f.isFile(name) {
		// Office's helper files (~$name.docx and the like) are not kept.
		if flag&os.O_CREATE != 0 {
			return nil, os.ErrPermission
		}
		return nil, os.ErrNotExist
	}
	l := f.link
	tmp, err := os.CreateTemp("", "alps-office-*")
	if err != nil {
		return nil, err
	}
	os.Remove(tmp.Name()) // gone once closed
	if flag&(os.O_WRONLY|os.O_RDWR|os.O_TRUNC) != 0 {
		return &officeFile{File: tmp, link: l, write: true}, nil
	}
	// Reading: the file's details now, its bytes only when Office reads them.
	// Listing a folder opens every file in it, and Office lists often.
	fi, err := f.statRemote(ctx)
	if err != nil {
		tmp.Close()
		return nil, err
	}
	return &officeFile{File: tmp, link: l, info: fi}, nil
}

// fetch fills the temporary file with the file's bytes from the server, the
// first time they are read.
func (f *officeFile) fetch() error {
	if f.fetched || f.write {
		return nil
	}
	f.fetched = true
	l := f.link
	dc, err := l.connect(alps.DAVClientLimits{})
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
	defer cancel()
	sp := dc.serverPath(l.path, false)
	fi, err := dc.cl.Stat(ctx, sp)
	if err != nil {
		return err
	}
	rc, err := dc.cl.Open(ctx, sp)
	if err != nil {
		return err
	}
	defer rc.Close()
	n, err := io.Copy(f.File, io.LimitReader(rc, maxOfficeIO+1))
	if err != nil {
		return err
	}
	if n > maxOfficeIO {
		return errors.New("file too large")
	}
	if _, err := f.File.Seek(0, io.SeekStart); err != nil {
		return err
	}
	// What Office now holds; a later save must be over this version.
	l.mu.Lock()
	l.etag = fi.ETag
	l.mu.Unlock()
	f.info = &fileInfo{name: l.name, size: n, mod: fi.ModTime, etag: fi.ETag}
	return nil
}

func (f *officeFile) Read(p []byte) (int, error) {
	if err := f.fetch(); err != nil {
		return 0, err
	}
	return f.File.Read(p)
}

func (f *officeFile) Seek(offset int64, whence int) (int64, error) {
	if err := f.fetch(); err != nil {
		return 0, err
	}
	return f.File.Seek(offset, whence)
}

// officeFile is the file's bytes in a temporary file: read from the server
// when opened to read, saved to it when a write is closed.
type officeFile struct {
	*os.File
	link    *officeLink
	write   bool
	fetched bool
	info    *fileInfo
}

func (f *officeFile) Readdir(count int) ([]fs.FileInfo, error) {
	return nil, os.ErrInvalid
}

func (f *officeFile) Stat() (fs.FileInfo, error) {
	if f.info != nil {
		return f.info, nil
	}
	st, err := f.File.Stat()
	if err != nil {
		return nil, err
	}
	return &fileInfo{name: f.link.name, size: st.Size(), mod: time.Now()}, nil
}

func (f *officeFile) Close() error {
	defer f.File.Close()
	if !f.write {
		return nil
	}
	l := f.link
	if _, err := f.File.Seek(0, io.SeekStart); err != nil {
		return err
	}
	dc, err := l.connect(alps.DAVClientLimits{})
	if err != nil {
		return err
	}
	l.mu.Lock()
	known := l.etag
	l.mu.Unlock()
	opts := &webdav.CreateOptions{}
	if known != "" {
		opts.IfMatch = webdav.ConditionalMatch(quoteETag(known))
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Minute)
	defer cancel()
	sp := dc.serverPath(l.path, false)
	wc, err := dc.cl.Create(ctx, sp, opts)
	if err != nil {
		return err
	}
	_, copyErr := io.Copy(wc, f.File)
	if err := wc.Close(); err != nil {
		return err
	}
	if copyErr != nil {
		return copyErr
	}
	if fi, err := dc.cl.Stat(ctx, sp); err == nil {
		l.mu.Lock()
		l.etag = fi.ETag
		l.mu.Unlock()
		f.info = &fileInfo{name: l.name, size: fi.Size, mod: fi.ModTime, etag: fi.ETag}
	}
	return nil
}

// dirFile is the link's folder: it lists the one file.
type dirFile struct {
	entries []os.FileInfo
	read    bool
}

func (d *dirFile) Close() error                                 { return nil }
func (d *dirFile) Read(p []byte) (int, error)                   { return 0, os.ErrInvalid }
func (d *dirFile) Write(p []byte) (int, error)                  { return 0, os.ErrPermission }
func (d *dirFile) Seek(offset int64, whence int) (int64, error) { return 0, os.ErrInvalid }
func (d *dirFile) Stat() (fs.FileInfo, error)                   { return dirInfo{}, nil }
func (d *dirFile) Readdir(count int) ([]fs.FileInfo, error) {
	if d.read {
		if count > 0 {
			return nil, io.EOF
		}
		return nil, nil
	}
	d.read = true
	return d.entries, nil
}

type dirInfo struct{}

func (dirInfo) Name() string       { return "/" }
func (dirInfo) Size() int64        { return 0 }
func (dirInfo) Mode() os.FileMode  { return os.ModeDir | 0o755 }
func (dirInfo) ModTime() time.Time { return time.Time{} }
func (dirInfo) IsDir() bool        { return true }
func (dirInfo) Sys() any           { return nil }

type fileInfo struct {
	name string
	size int64
	mod  time.Time
	etag string
}

func (f *fileInfo) Name() string       { return f.name }
func (f *fileInfo) Size() int64        { return f.size }
func (f *fileInfo) Mode() os.FileMode  { return 0o644 }
func (f *fileInfo) ModTime() time.Time { return f.mod }
func (f *fileInfo) IsDir() bool        { return false }
func (f *fileInfo) Sys() any           { return nil }

// ETag gives the server's own version tag, so Office sees a save it made.
func (f *fileInfo) ETag(ctx context.Context) (string, error) {
	if f.etag == "" {
		return "", xwebdav.ErrNotImplemented
	}
	return quoteETag(f.etag), nil
}

// ContentType saves x/net/webdav from reading the file to guess it.
func (f *fileInfo) ContentType(ctx context.Context) (string, error) {
	if t := mime.TypeByExtension(path.Ext(f.name)); t != "" {
		return t, nil
	}
	return "application/octet-stream", nil
}
