
import { useMemo } from 'react'
import { useNoteStore } from '../store/noteStore'

const tagHeaderStyle = { fontSize: 12 }

export default function Sidebar() {
  const { notes, activeTag, setActiveTag } = useNoteStore()
  const tags = useMemo(() => {
    const m = new Map<string, number>()
    for (const note of notes) {
      for (const tag of note.tags) {
        m.set(tag, (m.get(tag) ?? 0) + 1)
      }
    }
    return Array.from(m.entries()).sort((a,b)=> b[1]-a[1])
  }, [notes])

  return (
    <aside className="sidebar">
      <h1>Keep</h1>
      <ul>
        <li className={!activeTag ? 'active' : ''} onClick={() => setActiveTag(null)}>
          <span>Notes</span><span>{notes.length}</span>
        </li>
      </ul>
      <div className="muted" style={tagHeaderStyle}>Tags</div>
      <ul>
        {tags.map(([t, c]) => (
          <li key={t} className={activeTag===t ? 'active' : ''} onClick={()=> setActiveTag(t)}>
            <span>#{t}</span><span>{c}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
