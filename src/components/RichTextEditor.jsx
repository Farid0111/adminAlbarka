import { useRef, useEffect } from 'react'
import './RichTextEditor.css'

const FONT_SIZES = [
  { value: '', label: 'Taille' },
  { value: '12px', label: 'Petit' },
  { value: '14px', label: 'Normal' },
  { value: '16px', label: 'Moyen' },
  { value: '18px', label: 'Grand' },
  { value: '22px', label: 'Très grand' },
]

function applySize(size) {
  const sel = window.getSelection()
  if (!sel.rangeCount) return
  const range = sel.getRangeAt(0)
  if (size) {
    if (range.collapsed) {
      document.execCommand('insertHTML', false, '<span style="font-size: ' + size + '">\u200b</span>')
    } else {
      const span = document.createElement('span')
      span.style.fontSize = size
      try {
        range.surroundContents(span)
      } catch {
        span.appendChild(range.extractContents())
        range.insertNode(span)
      }
    }
  } else {
    document.execCommand('removeFormat', false, null)
  }
}

export default function RichTextEditor({ value = '', onChange, placeholder = 'Décrivez le produit...', id }) {
  const editorRef = useRef(null)

  useEffect(() => {
    const el = editorRef.current
    if (el) el.innerHTML = value || ''
  }, []) // initial value only on mount (form uses key so remounts when product changes)

  const handleInput = () => {
    const el = editorRef.current
    if (!el) return
    onChange?.(el.innerHTML || '')
  }

  const exec = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg)
    editorRef.current?.focus()
    handleInput()
  }

  const handleToolbarClick = (e) => {
    e.preventDefault()
    const btn = e.target.closest('button')
    if (!btn) return
    const cmd = btn.dataset.cmd
    const arg = btn.dataset.arg || null
    if (cmd) exec(cmd, arg)
  }

  const handleSizeChange = (e) => {
    const size = e.target.value
    editorRef.current?.focus()
    applySize(size)
    handleInput()
    e.target.value = ''
  }

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" onClick={handleToolbarClick} role="toolbar" aria-label="Formatage">
        <button type="button" className="toolbar-btn" data-cmd="bold" title="Gras">
          <strong>B</strong>
        </button>
        <button type="button" className="toolbar-btn" data-cmd="italic" title="Italique">
          <em>I</em>
        </button>
        <button type="button" className="toolbar-btn" data-cmd="underline" title="Souligné">
          <u>U</u>
        </button>
        <span className="toolbar-sep" />
        <select
          className="toolbar-size"
          onChange={handleSizeChange}
          title="Taille du texte"
          defaultValue=""
          aria-label="Taille du texte"
        >
          {FONT_SIZES.map(({ value: v, label }) => (
            <option key={v || 'default'} value={v}>
              {label}
            </option>
          ))}
        </select>
        <span className="toolbar-sep" />
        <button type="button" className="toolbar-btn" data-cmd="insertUnorderedList" title="Liste à puces">
          • Liste
        </button>
        <button type="button" className="toolbar-btn" data-cmd="insertOrderedList" title="Liste numérotée">
          1. Liste
        </button>
      </div>
      <div
        ref={editorRef}
        id={id}
        className="rich-text-content"
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onPaste={handleInput}
        data-placeholder={placeholder}
        role="textbox"
        aria-label={placeholder}
      />
    </div>
  )
}
