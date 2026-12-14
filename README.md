# Markdownly

A dependency-free markdown editor with live preview, a formatting toolbar, and HTML export. The markdown parser is written from scratch.

## Features

- ✍️ Live preview as you type
- 🛠️ Toolbar for headings, bold, italic, code, links, lists, and quotes
- 🧩 Hand-written parser: headings, lists, blockquotes, code fences, inline code, emphasis, links, images, horizontal rules
- 🔒 HTML is escaped before parsing, so typed content is safe to preview
- 💾 Drafts auto-save to `localStorage`
- 📄 Export a standalone HTML document or copy the HTML

## Run locally

Open `index.html` directly or serve with `python3 -m http.server 8000`.

## How it works

`app.js` escapes input first, then converts markdown to HTML in two passes: block-level parsing (lines) and inline parsing (emphasis, links, code). Fenced code blocks are protected from inline formatting.

## License

MIT © Tejas Garad
