
import { format } from 'date-fns'
import { Note } from '../types'
import { useNoteStore } from '../store/noteStore'
import DOMPurify from 'dompurify'

export default function NoteCard({ note, onEdit }: { note: Note; onEdit: (n: Note)=>void }) {
  const { remove, togglePin } = useNoteStore()

  const content = { __html: DOMPurify.sanitize(note.contentHtml) }

  return (
    <div className={`card color-${note.color}`}>
      <div className="row" style={{ justifyContent:'space-between', marginBottom: 12 }}>
        <h3 className="title">{DOMPurify.sanitize(note.title, { ALLOWED_TAGS: [] })}</h3>
        <div className="priority">{DOMPurify.sanitize(note.priority, { ALLOWED_TAGS: [] })}</div>
      </div>
      <div style={{ height: 140, overflow: 'hidden', marginBottom: 12, padding: 8, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 8 }}>
        <div dangerouslySetInnerHTML={content} />
      </div>
      <div style={{ marginTop: 8 }}>
        {note.tags.map(t => <span className="tag" key={t}>{DOMPurify.sanitize(t, { ALLOWED_TAGS: [] })}</span>)}
      </div>
      <div className="row" style={{ justifyContent:'space-between', marginTop: 10 }}>
        <small className="muted">{(() => {
          try {
            return format(new Date(note.updatedAt), 'yyyy-MM-dd HH:mm')
          } catch {
            return 'Invalid date'
          }
        })()}</small>
        <div className="row">
          <button className="btn" onClick={() => onEdit(note)}>✏️</button>
          <button className="btn" onClick={() => remove(note.id)}>🗑️</button>
          <button className="btn" onClick={() => togglePin(note.id)}>{note.pinned ? '📌' : '📍'}</button>
        </div>
      </div>
    </div>
  )
}
