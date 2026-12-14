/**
 * Previews built in the browser from a file's bytes: Markdown as formatted
 * text, Word documents as pages. Each comes back as a whole document for an
 * iframe's srcdoc. That frame is sandboxed without scripts and the document
 * carries a CSP that loads nothing from elsewhere, so a file cannot run code
 * or call out (a remote image in it is just not shown).
 */

/** The frame's sandbox: links may open in a new tab, nothing else. */
export const PREVIEW_SANDBOX = 'allow-popups allow-popups-to-escape-sandbox';

const CSP = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:";

/** The page's colours, so the preview follows the light or dark theme. */
export interface PreviewTheme {
  bg: string;
  fg: string;
  muted: string;
  border: string;
  accent: string;
  dark: boolean;
}

function frameDocument(head: string, body: string, theme: PreviewTheme, css: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="color-scheme" content="${theme.dark ? 'dark' : 'light'}">
<base target="_blank">
<style>
:root { color-scheme: ${theme.dark ? 'dark' : 'light'}; --bg: ${theme.bg}; --fg: ${theme.fg}; --muted: ${theme.muted}; --border: ${theme.border}; --accent: ${theme.accent}; }
html, body { margin: 0; background: var(--bg); color: var(--fg); }
${css}
</style>${head}</head><body>${body}</body></html>`;
}

const MARKDOWN_CSS = `
body { font: 15px/1.6 Inter, system-ui, sans-serif; padding: 24px clamp(16px, 5vw, 48px) 48px; }
main { max-width: 72ch; margin: 0 auto; }
h1, h2, h3, h4 { line-height: 1.25; margin: 1.6em 0 0.5em; text-wrap: balance; }
h1 { font-size: 1.8em; margin-top: 0.4em; }
h2 { font-size: 1.4em; padding-bottom: 0.2em; border-bottom: 1px solid var(--border); }
h3 { font-size: 1.15em; }
p, ul, ol, blockquote, pre, table { margin: 0 0 1em; }
a { color: var(--accent); }
code { font: 0.9em ui-monospace, SFMono-Regular, Menlo, monospace; background: color-mix(in srgb, var(--fg) 8%, transparent); padding: 0.1em 0.3em; border-radius: 4px; }
pre { background: color-mix(in srgb, var(--fg) 6%, transparent); padding: 12px 14px; border-radius: 6px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { margin-inline: 0; padding-inline-start: 14px; border-inline-start: 3px solid var(--border); color: var(--muted); }
table { border-collapse: collapse; display: block; overflow-x: auto; }
th, td { border: 1px solid var(--border); padding: 6px 10px; text-align: start; }
th { background: color-mix(in srgb, var(--fg) 5%, transparent); }
hr { border: 0; border-top: 1px solid var(--border); margin: 2em 0; }
img { max-width: 100%; }
li + li { margin-top: 0.2em; }
li > input:first-child { margin-inline-end: 0.4em; }
`;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Markdown as a document. HTML written into the file is shown as text, not
 * used: the formatting is Markdown's own.
 */
export async function markdownDocument(text: string, theme: PreviewTheme): Promise<string> {
  const { Marked } = await import('marked');
  const marked = new Marked({
    gfm: true,
    async: false,
    renderer: {
      html: (token: { text: string }) => escapeHtml(token.text),
    },
  });
  const body = marked.parse(text) as string;
  return frameDocument('', `<main>${body}</main>`, theme, MARKDOWN_CSS);
}

const DOCX_CSS = `
body { padding: 0; }
.docx-wrapper { background: ${'var(--wrap)'} !important; padding: 24px 12px !important; }
.docx-wrapper > section.docx { box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25) !important; margin-bottom: 24px !important; }
@media (max-width: 860px) {
  .docx-wrapper { padding: 8px !important; }
  .docx-wrapper > section.docx { width: auto !important; min-height: 0 !important; padding: 24px 16px !important; }
}
`;

/**
 * A Word (.docx) document as pages. Pictures in it are kept as data: URLs,
 * which the frame may show. Pages stay white in the dark theme, as on paper.
 */
export async function docxDocument(data: Blob, theme: PreviewTheme): Promise<string> {
  const { renderAsync } = await import('docx-preview');
  const body = document.createElement('div');
  const styles = document.createElement('div');
  await renderAsync(data, body, styles, {
    className: 'docx',
    inWrapper: true,
    breakPages: true,
    ignoreLastRenderedPageBreak: true,
    renderHeaders: true,
    renderFooters: true,
    renderFootnotes: true,
    renderEndnotes: true,
    useBase64URL: true,
    experimental: false,
  });
  const wrap = theme.dark ? '#2a2c31' : '#eef0f3';
  return frameDocument(
    styles.innerHTML,
    body.innerHTML,
    theme,
    `:root { --wrap: ${wrap}; color-scheme: light; } html, body { background: var(--wrap); color: #000; }` + DOCX_CSS,
  );
}
