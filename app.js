(function () {
  'use strict';
  var input = document.getElementById('input');
  var preview = document.getElementById('preview');
  var KEY = 'markdownly.draft';

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inline(text) {
    var codes = [];
    text = text.replace(/`([^`]+)`/g, function (_, code) {
      codes.push('<code>' + code + '</code>');
      return '\u0000CODE' + (codes.length - 1) + '\u0000';
    });
    text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    text = text.replace(/\u0000CODE(\d+)\u0000/g, function (_, i) { return codes[Number(i)]; });
    return text;
  }
  function parse(md) {
    var lines = escapeHtml(md).split(/\r?\n/);
    var out = [], inCode = false, codeBuf = [], listType = null, para = [];

    function flushPara() {
      if (para.length) { out.push('<p>' + inline(para.join('<br>')) + '</p>'); para = []; }
    }
    function closeList() { if (listType) { out.push('</' + listType + '>'); listType = null; } }

    lines.forEach(function (line) {
      if (/^```/.test(line)) {
        if (inCode) { out.push('<pre><code>' + codeBuf.join('\n') + '</code></pre>'); codeBuf = []; inCode = false; }
        else { flushPara(); closeList(); inCode = true; }
        return;
      }
      if (inCode) { codeBuf.push(line); return; }
      if (!line.trim()) { flushPara(); closeList(); return; }
      var heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        flushPara(); closeList();
        var level = heading[1].length;
        out.push('<h' + level + '>' + inline(heading[2]) + '</h' + level + '>');
        return;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { flushPara(); closeList(); out.push('<hr>'); return; }
      var quote = line.match(/^&gt;\s?(.*)$/);
      if (quote) { flushPara(); closeList(); out.push('<blockquote>' + inline(quote[1]) + '</blockquote>'); return; }
      var ul = line.match(/^\s*[-*+]\s+(.*)$/);
      var ol = line.match(/^\s*\d+\.\s+(.*)$/);
      if (ul || ol) {
        flushPara();
        var type = ul ? 'ul' : 'ol';
        if (listType !== type) { closeList(); out.push('<' + type + '>'); listType = type; }
        out.push('<li>' + inline((ul || ol)[1]) + '</li>');
        return;
      }
      closeList(); para.push(line);
    });
    if (inCode) out.push('<pre><code>' + codeBuf.join('\n') + '</code></pre>');
    flushPara(); closeList();
    return out.join('\n');
  }
  function htmlDocument(body) {
    return '<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="UTF-8"><title>Document</title></head>\n<body>\n' + body + '\n</body>\n</html>';
  }
  function render() {
    preview.innerHTML = parse(input.value) || '<p class="muted">Nothing to preview yet.</p>';
    var words = input.value.trim() ? input.value.trim().split(/\s+/).length : 0;
    document.getElementById('words').textContent = words + ' words · ' + input.value.length + ' chars';
    localStorage.setItem(KEY, input.value);
  }
  input.addEventListener('input', render);

  var inserts = {
    heading: ['# ', ''], bold: ['**', '**'], italic: ['*', '*'],
    code: ['`', '`'], link: ['[', '](https://example.com)'],
    list: ['- ', ''], quote: ['&gt; ', '']
  };
  document.querySelectorAll('[data-md]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pair = inserts[btn.dataset.md];
      var start = input.selectionStart, end = input.selectionEnd;
      var selected = input.value.slice(start, end);
      input.value = input.value.slice(0, start) + pair[0] + selected + pair[1] + input.value.slice(end);
      input.focus();
      input.setSelectionRange(start + pair[0].length, start + pair[0].length + selected.length);
      render();
    });
  });
  document.getElementById('download').addEventListener('click', function () {
    var blob = new Blob([htmlDocument(parse(input.value))], { type: 'text/html' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'document.html'; a.click(); URL.revokeObjectURL(a.href);
  });
  document.getElementById('copy').addEventListener('click', function (e) {
    navigator.clipboard.writeText(htmlDocument(parse(input.value))).then(function () {
      e.target.textContent = 'Copied!';
      setTimeout(function () { e.target.textContent = 'Copy HTML'; }, 1500);
    });
  });

  input.value = localStorage.getItem(KEY) || '# Welcome to Markdownly\n\nWrite **bold**, *italic*, `code`, and [links](https://github.com).\n\n- Live preview\n- Keyboard-free toolbar\n- Export to HTML\n\n> Everything runs locally in your browser.';
  render();
})();
