
import { useMemo, useState } from 'react'
import Sidebar from './components/Sidebar'
import NoteCard from './components/NoteCard'
import NoteEditorModal from './components/NoteEditorModal'
import SortModal from './components/SortModal'
import { useNoteStore, selectFilteredSortedNotes } from './store/noteStore'
import { Note } from './types'
import { useDebounce } from './hooks/useDebounce'

export default function App() {
  const store = useNoteStore()
  const [openEditor, setOpenEditor] = useState(false)
  const [openSort, setOpenSort] = useState(false)
  const [editing, setEditing] = useState<Note | null>(null)

  const debouncedQuery = useDebounce(store.query, 300)
  const { pinnedNotes, regularNotes } = useMemo(() => {
    let filtered = store.notes.filter(n => !n.trashed && !n.archived)
    if (debouncedQuery) {
      const q = debouncedQuery.toLowerCase()
      filtered = filtered.filter(n => n.title.toLowerCase().includes(q))
    }
    if (store.activeTag) filtered = filtered.filter(n => n.tags.includes(store.activeTag!))
    
    const sortFn = (a: Note, b: Note) => {
      if (store.sort.field === 'priority') {
        const order = { HIGH: 3, MEDIUM: 2, LOW: 1 }
        const diff = order[b.priority] - order[a.priority]
        return store.sort.direction === 'asc' ? -diff : diff
      }
      const dateA = store.sort.field === 'created' ? a.createdAt : a.updatedAt
      const dateB = store.sort.field === 'created' ? b.createdAt : b.updatedAt
      const diff = new Date(dateB).getTime() - new Date(dateA).getTime()
      return store.sort.direction === 'asc' ? -diff : diff
    }
    
    const pinned = filtered.filter(n => n.pinned).sort(sortFn)
    const regular = filtered.filter(n => !n.pinned).sort(sortFn)
    
    return { pinnedNotes: pinned, regularNotes: regular }
  }, [debouncedQuery, store.activeTag, store.sort.field, store.sort.direction, store.notes])

  const onCreate = (payload: Omit<Note, 'id'|'createdAt'|'updatedAt'>) => store.add(payload)
  const onUpdate = (payload: Omit<Note, 'id'|'createdAt'|'updatedAt'>) => {
    if (!editing) return
    store.update(editing.id, payload)
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="content">
        <div className="topbar">
          <input className="search" placeholder="노트의 제목을 입력해주세요." value={store.query} onChange={e => store.setQuery(e.target.value)} />
          <button className="btn" onClick={() => setOpenSort(true)}>정렬</button>
          <button className="btn primary" onClick={() => { setEditing(null); setOpenEditor(true) }}>＋</button>
        </div>

        {pinnedNotes.length > 0 && (
          <>
            <h2 style={{ margin: '16px 0 12px', fontSize: 18, fontWeight: 600, color: '#374151' }}>핀된 노트</h2>
            <div className="grid">
              {pinnedNotes.map(n => (
                <NoteCard key={n.id} note={n} onEdit={(note)=> { setEditing(note); setOpenEditor(true) }} />
              ))}
            </div>
          </>
        )}
        
        {regularNotes.length > 0 && (
          <>
            <h2 style={{ margin: pinnedNotes.length > 0 ? '32px 0 12px' : '16px 0 12px', fontSize: 18, fontWeight: 600, color: '#374151' }}>노트</h2>
            <div className="grid">
              {regularNotes.map(n => (
                <NoteCard key={n.id} note={n} onEdit={(note)=> { setEditing(note); setOpenEditor(true) }} />
              ))}
            </div>
          </>
        )}

        <NoteEditorModal
          open={openEditor}
          onClose={() => setOpenEditor(false)}
          onSubmit={editing ? onUpdate : onCreate}
          initial={editing ?? {}}
        />
        <SortModal open={openSort} onClose={() => setOpenSort(false)} value={store.sort} onChange={store.setSort} />
      </main>
    </div>
  )
}
