// Package files is a Files tab over a plain WebDAV server (RFC 4918): browse a
// folder tree and view or download its files.
//
// The folder and login are each user's DAV connection for the "files" service
// (Settings > Files), kept as Calendar's and Contacts' are; [plugin.files]
// server is the default folder, used with the mail login when a user saved
// none.
package files

import (
	"context"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"net/url"
	"path"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/migadu/alps"
	"github.com/migadu/alps/provider"
	"github.com/migadu/go-webdav"
)

const name = "files"

func init() {
	alps.RegisterPluginLoader(func(s *alps.Server) ([]alps.Plugin, error) {
		if !s.PluginEnabled(name) {
			return nil, nil
		}
		raw := s.Options.Plugins[name]
		// As Calendar and Contacts: a section without a server still loads,
		// so each user can set up a folder of their own.
		if raw.Server == "" && !raw.Enabled {
			return nil, nil
		}
		if raw.Server != "" {
			if u, err := url.Parse(raw.Server); err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Host == "" {
				return nil, fmt.Errorf("files: server must be an http(s) URL, got %q", raw.Server)
			}
		}
		p := alps.GoPlugin{Name: name}
		p.GET("/files/list", handleList)
		p.GET("/files/content", handleContent)
		p.POST("/files/upload", handleUpload)
		p.POST("/files/folder", handleNewFolder)
		p.POST("/files/move", handleMove)
		p.POST("/files/delete", handleDelete)
		p.POST("/files/save", handleSave)
		p.POST("/files/office", handleOfficeLink)
		// Office's WebDAV, by the code in the address rather than a session.
		for _, m := range []string{"OPTIONS", "GET", "PUT", "PROPFIND", "PROPPATCH", "LOCK", "UNLOCK", "DELETE", "MKCOL", "MOVE", "COPY"} {
			p.AddPublicRoute(m, davPrefix, handleOfficeDAV)
		}
		return p.Loader()(s)
	})
}

// conn is one request's way to the user's folder.
type conn struct {
	cl   *webdav.Client
	root *url.URL
}

// bulk lifts the time and size bounds a personal DAV server gets, for file
// transfers; the request's own context ends them instead.
var (
	listing = alps.DAVClientLimits{ResponseBytes: 16 << 20, Timeout: 60 * time.Second}
	bulk    = alps.DAVClientLimits{}
)

func connect(c *alps.Context, limits alps.DAVClientLimits) (*conn, error) {
	def := c.Server.DAVDefaultServer(provider.ServiceFiles, c.Session.Username())
	resolved, err := c.Session.ResolveDAVConnection(provider.ServiceFiles, def)
	if err != nil {
		return nil, alps.NewHTTPError(http.StatusBadGateway, "files_connection_unreadable")
	}
	if resolved.Server == "" {
		return nil, alps.NewHTTPError(http.StatusNotFound, "files_not_configured")
	}
	u, err := url.Parse(resolved.Server)
	if err != nil {
		return nil, alps.NewHTTPError(http.StatusBadRequest, "files_invalid_server")
	}
	if !strings.HasSuffix(u.Path, "/") {
		u.Path += "/"
	}
	hc, err := alps.DAVHTTPClientWith(resolved, limits)
	if err != nil {
		return nil, alps.NewHTTPError(http.StatusBadRequest, "files_invalid_server")
	}
	cl, err := webdav.NewClient(hc, u.String())
	if err != nil {
		return nil, err
	}
	return &conn{cl: cl, root: u}, nil
}

// cleanPath turns the ?path= value into a path below the root: always
// starting with "/", never climbing above it.
func cleanPath(p string) (string, error) {
	if strings.ContainsRune(p, 0) {
		return "", alps.NewHTTPError(http.StatusBadRequest, "invalid path")
	}
	for _, seg := range strings.Split(p, "/") {
		if seg == ".." {
			return "", alps.NewHTTPError(http.StatusBadRequest, "invalid path")
		}
	}
	return path.Clean("/" + p), nil
}

// serverPath is the path to ask the server for: the root's own path plus p.
func (dc *conn) serverPath(p string, dir bool) string {
	sp := strings.TrimSuffix(dc.root.Path, "/") + p
	if dir && !strings.HasSuffix(sp, "/") {
		sp += "/"
	}
	return sp
}

type entry struct {
	Name    string    `json:"name"`
	Path    string    `json:"path"`
	IsDir   bool      `json:"isDir"`
	Size    int64     `json:"size"`
	ModTime time.Time `json:"modTime"`
	Type    string    `json:"type,omitempty"`
}

func handleList(c *alps.Context) error {
	p, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	dc, err := connect(c, listing)
	if err != nil {
		return err
	}
	cl := dc.cl
	ctx, cancel := context.WithTimeout(c.Request.Context(), 30*time.Second)
	defer cancel()
	want := dc.serverPath(p, true)
	infos, err := cl.ReadDir(ctx, want, false)
	if err != nil {
		return davError(err)
	}
	rootPath := strings.TrimSuffix(dc.root.Path, "/")
	out := []entry{}
	for _, fi := range infos {
		fp := strings.TrimSuffix(fi.Path, "/")
		if fp == strings.TrimSuffix(want, "/") {
			continue // the folder itself
		}
		rel := strings.TrimPrefix(fp, rootPath)
		if dec, err := url.PathUnescape(rel); err == nil {
			rel = dec
		}
		out = append(out, entry{
			Name:    path.Base(rel),
			Path:    rel,
			IsDir:   fi.IsDir,
			Size:    fi.Size,
			ModTime: fi.ModTime,
			Type:    fi.MIMEType,
		})
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].IsDir != out[j].IsDir {
			return out[i].IsDir
		}
		return strings.ToLower(out[i].Name) < strings.ToLower(out[j].Name)
	})
	return c.JSON(http.StatusOK, map[string]interface{}{"path": p, "entries": out})
}

// inlineTypes are shown in the browser; anything else is sent as a download,
// so a file from the WebDAV server never runs as a page on ALPS's origin.
var inlineTypes = map[string]bool{
	"application/pdf": true,
	"image/png":       true, "image/jpeg": true, "image/gif": true, "image/webp": true,
	"text/plain": true, "text/csv": true, "text/markdown": true,
	"audio/mpeg": true, "audio/ogg": true, "video/mp4": true, "video/webm": true,
}

func contentType(name string) string {
	ext := strings.ToLower(path.Ext(name))
	switch ext {
	case ".md", ".markdown":
		return "text/markdown"
	case ".txt", ".log":
		return "text/plain"
	case ".csv":
		return "text/csv"
	}
	t, _, _ := mime.ParseMediaType(mime.TypeByExtension(ext))
	if t == "" {
		return "application/octet-stream"
	}
	return t
}

func handleContent(c *alps.Context) error {
	p, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	if p == "/" {
		return alps.NewHTTPError(http.StatusBadRequest, "not a file")
	}
	dc, err := connect(c, bulk)
	if err != nil {
		return err
	}
	cl := dc.cl
	ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Minute)
	defer cancel()
	sp := dc.serverPath(p, false)
	fi, err := cl.Stat(ctx, sp)
	if err != nil {
		return davError(err)
	}
	if fi.IsDir {
		return alps.NewHTTPError(http.StatusBadRequest, "not a file")
	}
	rc, err := cl.Open(ctx, sp)
	if err != nil {
		return davError(err)
	}
	defer rc.Close()

	base := path.Base(p)
	ct := contentType(base)
	disp := "inline"
	if c.QueryParam("download") == "1" || !inlineTypes[ct] {
		disp = "attachment"
		if !inlineTypes[ct] {
			ct = "application/octet-stream"
		}
	}
	if strings.HasPrefix(ct, "text/") {
		ct += "; charset=utf-8"
	}
	h := c.Response.Header()
	h.Set("Content-Disposition", mime.FormatMediaType(disp, map[string]string{"filename": base}))
	h.Set("X-Content-Type-Options", "nosniff")
	// The version read, so an editor can save only over this version.
	if fi.ETag != "" {
		h.Set("X-Files-ETag", fi.ETag)
	}
	// Browsers refuse to run their PDF viewer in a sandboxed document, so a
	// PDF gets the restrictive policy without the sandbox directive.
	csp := "default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'"
	if ct != "application/pdf" {
		csp = "sandbox; " + csp
	}
	h.Set("Content-Security-Policy", csp)
	h.Set("Cache-Control", "private, no-store")
	if fi.Size > 0 {
		h.Set("Content-Length", strconv.FormatInt(fi.Size, 10))
	}
	return c.Stream(http.StatusOK, ct, rc)
}

func davError(err error) error {
	var he *webdav.HTTPError
	if errors.As(err, &he) {
		switch he.Code {
		case http.StatusNotFound:
			return alps.NewHTTPError(http.StatusNotFound, "not found")
		case http.StatusUnauthorized, http.StatusForbidden:
			return alps.NewHTTPError(http.StatusForbidden, "the file server refused access")
		}
	}
	return alps.NewHTTPError(http.StatusBadGateway, fmt.Sprintf("file server: %v", err))
}

// maxUpload caps one uploaded file.
const maxUpload = 512 << 20

// validName is a file or folder name a user may create: one path segment.
func validName(n string) bool {
	return n != "" && n != "." && n != ".." && len(n) <= 255 &&
		!strings.ContainsAny(n, "/\\\x00") && strings.TrimSpace(n) == n
}

// handleUpload stores the multipart "file" parts in the folder ?path=. A name
// already taken is refused with 409, unless ?overwrite=1.
func handleUpload(c *alps.Context) error {
	dir, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	overwrite := c.QueryParam("overwrite") == "1"
	// Uploads take longer than ALPS's usual read deadline.
	rc := http.NewResponseController(c.Response)
	_ = rc.SetReadDeadline(time.Now().Add(30 * time.Minute))
	_ = rc.SetWriteDeadline(time.Now().Add(30 * time.Minute))

	mr, err := c.Request.MultipartReader()
	if err != nil {
		return alps.NewHTTPError(http.StatusBadRequest, "expected a multipart upload")
	}
	dc, err := connect(c, bulk)
	if err != nil {
		return err
	}
	cl := dc.cl
	ctx := c.Request.Context()
	var saved []entry
	for {
		part, err := mr.NextPart()
		if err == io.EOF {
			break
		}
		if err != nil {
			return alps.NewHTTPError(http.StatusBadRequest, "upload interrupted")
		}
		if part.FormName() != "file" {
			part.Close()
			continue
		}
		name := path.Base(strings.ReplaceAll(part.FileName(), "\\", "/"))
		if !validName(name) {
			part.Close()
			return alps.NewHTTPError(http.StatusBadRequest, "invalid file name")
		}
		target := path.Join(dir, name)
		sp := dc.serverPath(target, false)
		if !overwrite {
			if _, err := cl.Stat(ctx, sp); err == nil {
				part.Close()
				return c.JSON(http.StatusConflict, map[string]string{"error": "exists", "name": name})
			}
		}
		wc, err := cl.Create(ctx, sp, nil)
		if err != nil {
			part.Close()
			return davError(err)
		}
		n, copyErr := io.Copy(wc, io.LimitReader(part, maxUpload+1))
		closeErr := wc.Close()
		part.Close()
		if n > maxUpload {
			_ = cl.RemoveAll(ctx, sp)
			return alps.NewHTTPError(http.StatusRequestEntityTooLarge, "file too large")
		}
		if copyErr != nil {
			return alps.NewHTTPError(http.StatusBadRequest, "upload interrupted")
		}
		if closeErr != nil {
			return davError(closeErr)
		}
		saved = append(saved, entry{Name: name, Path: target, Size: n, ModTime: time.Now().UTC()})
	}
	if len(saved) == 0 {
		return alps.NewHTTPError(http.StatusBadRequest, "no file in the upload")
	}
	return c.JSON(http.StatusOK, map[string]interface{}{"saved": saved})
}

// handleNewFolder creates {"path": parent, "name": name}.
func handleNewFolder(c *alps.Context) error {
	var req struct {
		Path string `json:"path"`
		Name string `json:"name"`
	}
	if err := c.BindJSON(&req); err != nil {
		return c.RespondBindError(err)
	}
	dir, err := cleanPath(req.Path)
	if err != nil {
		return err
	}
	if !validName(req.Name) {
		return alps.NewHTTPError(http.StatusBadRequest, "invalid folder name")
	}
	dc, err := connect(c, listing)
	if err != nil {
		return err
	}
	cl := dc.cl
	target := path.Join(dir, req.Name)
	if err := cl.Mkdir(c.Request.Context(), dc.serverPath(target, true)); err != nil {
		var he *webdav.HTTPError
		if errors.As(err, &he) && he.Code == http.StatusMethodNotAllowed {
			return c.JSON(http.StatusConflict, map[string]string{"error": "exists", "name": req.Name})
		}
		return davError(err)
	}
	return c.JSON(http.StatusOK, entry{Name: req.Name, Path: target, IsDir: true, ModTime: time.Now().UTC()})
}

// handleMove renames or moves {"path": what, "toDir": into, "name": as}: a
// rename keeps toDir, a move keeps name. It never replaces what is there.
func handleMove(c *alps.Context) error {
	var req struct {
		Path  string `json:"path"`
		ToDir string `json:"toDir"`
		Name  string `json:"name"`
	}
	if err := c.BindJSON(&req); err != nil {
		return c.RespondBindError(err)
	}
	from, err := cleanPath(req.Path)
	if err != nil {
		return err
	}
	toDir, err := cleanPath(req.ToDir)
	if err != nil {
		return err
	}
	if from == "/" {
		return alps.NewHTTPError(http.StatusBadRequest, "the top folder cannot be moved")
	}
	if !validName(req.Name) {
		return alps.NewHTTPError(http.StatusBadRequest, "invalid name")
	}
	to := path.Join(toDir, req.Name)
	if to == from {
		return c.JSON(http.StatusOK, map[string]string{"path": to})
	}
	// A folder cannot go inside itself.
	if toDir == from || strings.HasPrefix(toDir, from+"/") {
		return alps.NewHTTPError(http.StatusBadRequest, "a folder cannot be moved into itself")
	}
	dc, err := connect(c, listing)
	if err != nil {
		return err
	}
	ctx := c.Request.Context()
	fi, err := dc.cl.Stat(ctx, dc.serverPath(from, false))
	if err != nil {
		return davError(err)
	}
	// A rename that only changes letter case is the same name to some servers;
	// otherwise refuse a name already taken before the server is asked.
	if !strings.EqualFold(to, from) {
		if _, err := dc.cl.Stat(ctx, dc.serverPath(to, false)); err == nil {
			return c.JSON(http.StatusConflict, map[string]string{"error": "exists", "name": req.Name})
		}
	}
	err = dc.cl.Move(ctx, dc.serverPath(from, fi.IsDir), dc.serverPath(to, fi.IsDir), &webdav.MoveOptions{NoOverwrite: true})
	if err != nil {
		var he *webdav.HTTPError
		if errors.As(err, &he) && he.Code == http.StatusPreconditionFailed {
			return c.JSON(http.StatusConflict, map[string]string{"error": "exists", "name": req.Name})
		}
		return davError(err)
	}
	return c.JSON(http.StatusOK, map[string]string{"path": to})
}

// handleDelete removes {"path": what}, a folder with everything in it. Where
// the server keeps a trash (Nextcloud does), it goes there.
func handleDelete(c *alps.Context) error {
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
	if p == "/" {
		return alps.NewHTTPError(http.StatusBadRequest, "the top folder cannot be deleted")
	}
	dc, err := connect(c, listing)
	if err != nil {
		return err
	}
	ctx := c.Request.Context()
	fi, err := dc.cl.Stat(ctx, dc.serverPath(p, false))
	if err != nil {
		return davError(err)
	}
	if err := dc.cl.RemoveAll(ctx, dc.serverPath(p, fi.IsDir)); err != nil {
		return davError(err)
	}
	return c.NoContent(http.StatusNoContent)
}

// The largest text an editor saves.
const maxSave = 8 << 20

// handleSave writes the request body to ?path=, as the text editor saves.
// With ?etag= it saves only over that version: when someone else has saved
// since, it answers 409 {"error": "changed"} and writes nothing. With
// ?create=1 it only makes a new file, answering 409 {"error": "exists"}
// when the name is taken.
func handleSave(c *alps.Context) error {
	p, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	if p == "/" || !validName(path.Base(p)) {
		return alps.NewHTTPError(http.StatusBadRequest, "invalid file name")
	}
	etag, create := c.QueryParam("etag"), c.QueryParam("create") == "1"
	if etag == "" && !create {
		return alps.NewHTTPError(http.StatusBadRequest, "etag or create required")
	}
	body, err := io.ReadAll(io.LimitReader(c.Request.Body, maxSave+1))
	if err != nil {
		return alps.NewHTTPError(http.StatusBadRequest, "upload interrupted")
	}
	if len(body) > maxSave {
		return alps.NewHTTPError(http.StatusRequestEntityTooLarge, "file too large")
	}
	dc, err := connect(c, listing)
	if err != nil {
		return err
	}
	ctx := c.Request.Context()
	opts := &webdav.CreateOptions{}
	if create {
		opts.IfNoneMatch = "*"
	} else {
		opts.IfMatch = webdav.ConditionalMatch(quoteETag(etag))
	}
	wc, err := dc.cl.Create(ctx, dc.serverPath(p, false), opts)
	if err != nil {
		return davError(err)
	}
	_, copyErr := wc.Write(body)
	err = wc.Close()
	if copyErr != nil && err == nil {
		err = copyErr
	}
	var he *webdav.HTTPError
	if errors.As(err, &he) && he.Code == http.StatusPreconditionFailed {
		if create {
			return c.JSON(http.StatusConflict, map[string]string{"error": "exists"})
		}
		return c.JSON(http.StatusConflict, map[string]string{"error": "changed"})
	}
	if err != nil {
		return davError(err)
	}
	// The version now there, for the next save.
	newTag := ""
	if fi, err := dc.cl.Stat(ctx, dc.serverPath(p, false)); err == nil {
		newTag = fi.ETag
	}
	return c.JSON(http.StatusOK, map[string]interface{}{"path": p, "etag": newTag, "size": len(body)})
}

// quoteETag puts an entity-tag in header form: as Stat gives it, unquoted.
func quoteETag(t string) string {
	if strings.HasPrefix(t, `"`) || strings.HasPrefix(t, `W/"`) {
		return t
	}
	return `"` + t + `"`
}
