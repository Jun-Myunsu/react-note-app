
import { useState, KeyboardEvent, useRef, useEffect } from 'react'
import DOMPurify from 'dompurify'
import { useNoteStore } from '../store/noteStore'

export default function TagInput({ value, onChange }: { value: string[], onChange: (tags: string[]) => void }) {
  const { notes } = useNoteStore()
  const [text, setText] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showTagModal, setShowTagModal] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  
  const allTags = Array.from(new Set(notes.flatMap(n => n.tags))).filter(tag => !value.includes(tag))
  const filteredTags = text ? allTags.filter(tag => tag.toLowerCase().includes(text.toLowerCase())) : []
  
  useEffect(() => {
    if (showTagModal) dialogRef.current?.showModal()
    else dialogRef.current?.close()
  }, [showTagModal])
  
  const add = (t: string) => {
    const v = t.trim()
    if (!v) return
    if (!value.includes(v)) onChange([...value, v])
    setText('')
    setShowSuggestions(false)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      add(text)
    } else if (e.key === 'Backspace' && !text) {
      onChange(value.slice(0, -1))
    }
  }
  return (
    <div style={{ position: 'relative' }}>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        {value.map(t => (
          <span key={t} className="tag" onClick={() => onChange(value.filter(x => x !== t))}>#{DOMPurify.sanitize(t, { ALLOWED_TAGS: [] })} ×</span>
        ))}
        <input
          placeholder="태그 추가 후 Enter"
          value={text}
          onChange={e => {
            setText(e.target.value)
            setShowSuggestions(e.target.value.length > 0)
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: '6px 10px', flex: 1 }}
        />
        <button 
          type="button"
          className="btn" 
          style={{ fontSize: 12, padding: '6px 10px' }}
          onClick={() => setShowTagModal(true)}
        >
          Add Tag
        </button>
      </div>
      {showSuggestions && filteredTags.length > 0 && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', border: '1px solid #e5e7eb', borderRadius: 8, marginTop: 4, maxHeight: 150, overflowY: 'auto', zIndex: 10 }}>
          {filteredTags.slice(0, 10).map(tag => (
            <div key={tag} onClick={() => add(tag)} style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6' }} onMouseEnter={e => e.target.style.backgroundColor = '#f9fafb'} onMouseLeave={e => e.target.style.backgroundColor = 'white'}>
              #{tag}
            </div>
          ))}
        </div>
      )}
      
      <dialog ref={dialogRef}>
        <div className="modal" style={{ width: '300px' }}>
          <div className="header">태그 선택</div>
          <div className="body" style={{ maxHeight: '200px', overflowY: 'auto' }}>
            {allTags.length === 0 ? (
              <p className="muted">사용 가능한 태그가 없습니다.</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {allTags.map(tag => (
                  <span 
                    key={tag} 
                    className="tag" 
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      add(tag)
                      setShowTagModal(false)
                    }}
                  >
                    #{DOMPurify.sanitize(tag, { ALLOWED_TAGS: [] })}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="actions">
            <button className="btn" onClick={() => setShowTagModal(false)}>닫기</button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
