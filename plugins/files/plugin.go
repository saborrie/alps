// Package files is a Files tab over a plain WebDAV server (RFC 4918): browse a
// folder tree and view or download its files.
//
// This first version signs in to the WebDAV server with one login set in the
// config, the same for every ALPS user. Per-user logins come later.
package files

import (
	"context"
	"errors"
	"fmt"
	"io"
	"mime"
	"net/http"
	"net/url"
	"os"
	"path"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/migadu/alps"
	"github.com/migadu/go-webdav"
)

const name = "files"

// config is [plugin.files]: server is the WebDAV URL of the folder the tree
// starts at; options.username with options.password or options.password_file
// is the login.
type config struct {
	root     *url.URL
	username string
	password string
}

func init() {
	alps.RegisterPluginLoader(func(s *alps.Server) ([]alps.Plugin, error) {
		if !s.PluginEnabled(name) {
			return nil, nil
		}
		raw := s.Options.Plugins[name]
		if raw.Server == "" {
			return nil, nil
		}
		cfg, err := parseConfig(raw)
		if err != nil {
			return nil, fmt.Errorf("files: %w", err)
		}
		p := alps.GoPlugin{Name: name}
		p.GET("/files/list", func(c *alps.Context) error { return handleList(c, cfg) })
		p.GET("/files/content", func(c *alps.Context) error { return handleContent(c, cfg) })
		p.POST("/files/upload", func(c *alps.Context) error { return handleUpload(c, cfg) })
		p.POST("/files/folder", func(c *alps.Context) error { return handleNewFolder(c, cfg) })
		return p.Loader()(s)
	})
}

func parseConfig(raw alps.PluginConfig) (*config, error) {
	u, err := url.Parse(raw.Server)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Host == "" {
		return nil, fmt.Errorf("server must be an http(s) URL, got %q", raw.Server)
	}
	if !strings.HasSuffix(u.Path, "/") {
		u.Path += "/"
	}
	cfg := &config{root: u}
	str := func(k string) string { v, _ := raw.Options[k].(string); return v }
	cfg.username = str("username")
	cfg.password = str("password")
	if f := str("password_file"); f != "" {
		b, err := os.ReadFile(f)
		if err != nil {
			return nil, fmt.Errorf("reading password_file: %w", err)
		}
		cfg.password = strings.TrimSpace(string(b))
	}
	return cfg, nil
}

func (cfg *config) client() (*webdav.Client, error) {
	var hc webdav.HTTPClient = &http.Client{Timeout: 60 * time.Second}
	if cfg.username != "" {
		hc = webdav.HTTPClientWithBasicAuth(hc, cfg.username, cfg.password)
	}
	return webdav.NewClient(hc, cfg.root.String())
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
func (cfg *config) serverPath(p string, dir bool) string {
	sp := strings.TrimSuffix(cfg.root.Path, "/") + p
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

func handleList(c *alps.Context, cfg *config) error {
	p, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	cl, err := cfg.client()
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(c.Request.Context(), 30*time.Second)
	defer cancel()
	want := cfg.serverPath(p, true)
	infos, err := cl.ReadDir(ctx, want, false)
	if err != nil {
		return davError(err)
	}
	rootPath := strings.TrimSuffix(cfg.root.Path, "/")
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

func handleContent(c *alps.Context, cfg *config) error {
	p, err := cleanPath(c.QueryParam("path"))
	if err != nil {
		return err
	}
	if p == "/" {
		return alps.NewHTTPError(http.StatusBadRequest, "not a file")
	}
	cl, err := cfg.client()
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(c.Request.Context(), 10*time.Minute)
	defer cancel()
	sp := cfg.serverPath(p, false)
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
func handleUpload(c *alps.Context, cfg *config) error {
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
	cl, err := cfg.client()
	if err != nil {
		return err
	}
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
		sp := cfg.serverPath(target, false)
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
func handleNewFolder(c *alps.Context, cfg *config) error {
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
	cl, err := cfg.client()
	if err != nil {
		return err
	}
	target := path.Join(dir, req.Name)
	if err := cl.Mkdir(c.Request.Context(), cfg.serverPath(target, true)); err != nil {
		var he *webdav.HTTPError
		if errors.As(err, &he) && he.Code == http.StatusMethodNotAllowed {
			return c.JSON(http.StatusConflict, map[string]string{"error": "exists", "name": req.Name})
		}
		return davError(err)
	}
	return c.JSON(http.StatusOK, entry{Name: req.Name, Path: target, IsDir: true, ModTime: time.Now().UTC()})
}
