
import { useEffect, useRef, useState } from 'react'
import ReactQuill from 'react-quill'
import TagInput from './TagInput'
import { NoteColor, Priority, Note } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (payload: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  initial?: Partial<Note>
}

const colorOptions: { label: string; value: NoteColor }[] = [
  { label: 'White', value: 'white' },
  { label: 'Pink', value: 'pink' },
  { label: 'Blue', value: 'blue' },
  { label: 'Green', value: 'green' },
  { label: 'Yellow', value: 'yellow' },
]

export default function NoteEditorModal({ open, onClose, onSubmit, initial = {} }: Props) {
  const [title, setTitle] = useState('')
  const [contentHtml, setContentHtml] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [color, setColor] = useState<NoteColor>('white')
  const [priority, setPriority] = useState<Priority>('LOW')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setTitle(initial.title ?? '')
      setContentHtml(initial.contentHtml ?? '')
      setTags(initial.tags ?? [])
      setColor((initial.color as NoteColor) ?? 'white')
      setPriority((initial.priority as Priority) ?? 'LOW')
    }
  }, [open, initial.title, initial.contentHtml, initial.tags, initial.color, initial.priority])

  const dialogRef = useRef<HTMLDialogElement | null>(null)
  useEffect(() => {
    if (open) dialogRef.current?.showModal()
    else dialogRef.current?.close()
  }, [open])

  const submit = () => {
    if (!title.trim()) {
      setError('제목을 입력해줘!')
      return
    }
    setError('')
    onSubmit({ title, contentHtml, tags, color, priority, pinned: false, archived: false, trashed: false })
    onClose()
  }

  return (
    <dialog ref={dialogRef}>
      <div className="modal">
        <div className="header">노트 생성하기</div>
        <div className="body" style={{ display:'grid', gap: 12 }}>
          <input className="search" placeholder="제목" value={title} onChange={e => setTitle(e.target.value)} />
          {error && <div style={{ color: 'red', fontSize: 12 }}>{error}</div>}
          <div style={{ height: 300 }} className={`color-${color}`}>
            <ReactQuill theme="snow" value={contentHtml} onChange={setContentHtml} style={{ height: '250px' }} />
          </div>
          <div>
            <div style={{ fontSize:12, marginBottom:6, color:'#6b7280' }}>태그</div>
            <TagInput value={tags} onChange={setTags} />
          </div>
          <div className="row" style={{ justifyContent:'space-between' }}>
            <div className="row" style={{ gap:8 }}>
              <label>배경색:</label>
              <select className="pill" value={color} onChange={e => setColor(e.target.value as NoteColor)}>
                {colorOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="row" style={{ gap:8 }}>
              <label>우선순위:</label>
              <select className="pill" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
        </div>
        <div className="actions">
          <button className="btn" onClick={onClose}>취소</button>
          <button className="btn primary" onClick={submit}>+ 생성하기</button>
        </div>
      </div>
    </dialog>
  )
}
