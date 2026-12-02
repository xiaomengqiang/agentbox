import React, { useState, useRef, useEffect } from 'react';

// React escapes document text; raw HTML is intentionally displayed as text.
function inline(text) {
  return text.split(/(!?\[[^\]]*\]\([^\s)]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, i) => {
    const link = part.match(/^(!?)\[([^\]]*)\]\(([^\s)]+)\)$/);
    if (link) {
      const [, image, label, url] = link;
      if (!/^(https?:\/\/|\/(?!\/)|\.\.?\/|#)/i.test(url)) return label;
      return image ? <img key={i} src={url} alt={label} loading="lazy"/> : <a key={i} href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
    }
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2,-2)}</strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1,-1)}</code>;
    if (part.startsWith('*')) return <em key={i}>{part.slice(1,-1)}</em>;
    return part;
  });
}

export default function LibraryMarkdownPreview({ text, title, onChange, readOnly = true }) {
  const [editing, setEditing] = useState(false);
  const editorRef = useRef(null);
  useEffect(() => {
    const editor = editorRef.current;
    if (editing && editor) {
      editor.style.height = '0px';
      editor.style.height = Math.max(240, editor.scrollHeight) + 'px';
    }
  }, [editing, text]);
  const beginEditing = event => {
    if (readOnly || !onChange || event.target.closest('a')) return;
    setEditing(true);
  };
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^```/.test(line)) {
      const code = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++; blocks.push(<pre key={i}><code>{code.join('\n')}</code></pre>); continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) { blocks.push(React.createElement('h'+heading[1].length, {key:i}, inline(heading[2]))); i++; continue; }
    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) { blocks.push(<hr key={i}/>); i++; continue; }
    if (/^>\s?/.test(line)) {
      const quote = []; const key = i;
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/,''));
      blocks.push(<blockquote key={key}>{inline(quote.join('\n'))}</blockquote>); continue;
    }
    if (/^\s*([-+*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line); const items = []; const key = i;
      const pattern = ordered ? /^\s*\d+\.\s+/ : /^\s*[-+*]\s+/;
      while (i < lines.length && pattern.test(lines[i])) { items.push(<li key={i}>{inline(lines[i++].replace(pattern,''))}</li>); }
      blocks.push(React.createElement(ordered?'ol':'ul', {key, ...(ordered?{start:parseInt(line,10)}:{})}, items)); continue;
    }
    const paragraph = [line]; const key = i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|\s*([-+*]|\d+\.)\s|---+\s*$)/.test(lines[i])) paragraph.push(lines[i++]);
    blocks.push(<p key={key}>{inline(paragraph.join('\n'))}</p>);
  }
  return <div className="ab-library-document-scroll"><article
    className={'ab-library-markdown'+(!readOnly?' is-editable':'')}
    onClick={editing ? undefined : beginEditing}
    tabIndex={!readOnly && !editing ? 0 : undefined}
    aria-label={!readOnly ? '文档内容，点击或按回车编辑' : '文档内容'}
    onKeyDown={event=>{
      if (!editing && event.key==='Enter' && event.target===event.currentTarget && !readOnly) { event.preventDefault(); setEditing(true); }
    }}>
    {title && !/^#\s+/m.test(text) && <h1>{title}</h1>}
    {editing && !readOnly ? <textarea
      ref={editorRef} className="ab-library-markdown-editor" aria-label="编辑 Markdown 正文"
      autoFocus value={text} spellCheck={false}
      onChange={event=>onChange(event.target.value)}
      onBlur={()=>setEditing(false)}
      onKeyDown={event=>{
        if (event.key==='Escape' || ((event.metaKey || event.ctrlKey) && event.key==='Enter')) {
          event.preventDefault(); event.stopPropagation(); setEditing(false);
        }
      }}
    /> : blocks}
  </article></div>;
}
