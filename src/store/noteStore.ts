
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Note, Priority, NoteColor, SortOption } from '../types'
import { v4 as uuid } from 'uuid'
import { compareDesc } from 'date-fns'

interface State {
  notes: Note[]
  query: string
  activeTag: string | null
  showArchived: boolean
  sort: SortOption
  add: (payload: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  update: (id: string, patch: Partial<Note>) => void
  remove: (id: string) => void
  togglePin: (id: string) => void
  setQuery: (q: string) => void
  setActiveTag: (tag: string | null) => void
  setSort: (s: SortOption) => void
}

const defaultSort: SortOption = { field: 'updated', direction: 'desc' }

export const useNoteStore = create<State>()(
  persist(
    (set, get) => ({
      notes: [],
      query: '',
      activeTag: null,
      showArchived: false,
      sort: defaultSort,
      add: (payload) => {
        const now = new Date().toISOString()
        const note: Note = { id: uuid(), createdAt: now, updatedAt: now, ...payload }
        set({ notes: [note, ...get().notes] })
      },
      update: (id, patch) => {
        const notes = get().notes
        const index = notes.findIndex(n => n.id === id)
        if (index !== -1) {
          const updatedNotes = [...notes]
          updatedNotes[index] = { ...notes[index], ...patch, updatedAt: new Date().toISOString() }
          set({ notes: updatedNotes })
        }
      },
      remove: (id) => set({ notes: get().notes.filter(n => n.id !== id) }),
      togglePin: (id) => {
        const notes = get().notes
        const index = notes.findIndex(n => n.id === id)
        if (index !== -1) {
          const updatedNotes = [...notes]
          updatedNotes[index] = { ...notes[index], pinned: !notes[index].pinned }
          set({ notes: updatedNotes })
        }
      },
      setQuery: (q) => set({ query: q }),
      setActiveTag: (t) => set({ activeTag: t }),
      setSort: (s) => set({ sort: s }),
    }),
    {
      name: 'notes-store-v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

let cachedResult: Note[] = []
let lastState: { notes: Note[], query: string, activeTag: string | null, sort: SortOption } | null = null

export function selectFilteredSortedNotes() {
  const { notes, query, activeTag, sort } = useNoteStore.getState()
  
  if (lastState && 
      lastState.notes === notes && 
      lastState.query === query && 
      lastState.activeTag === activeTag && 
      lastState.sort === sort) {
    return cachedResult
  }
  
  let list = notes.filter(n => !n.trashed && !n.archived)
  if (query) {
    const q = query.toLowerCase()
    list = list.filter(n => n.title.toLowerCase().includes(q))
  }
  if (activeTag) list = list.filter(n => n.tags.includes(activeTag))

  list.sort((a, b) => {
    // 핀된 노트를 먼저 정렬
    if (a.pinned !== b.pinned) {
      return b.pinned ? 1 : -1
    }
    
    if (sort.field === 'priority') {
      const order = { HIGH: 3, MEDIUM: 2, LOW: 1 }
      const diff = order[b.priority] - order[a.priority]
      return sort.direction === 'asc' ? -diff : diff
    }
    const dateA = sort.field === 'created' ? a.createdAt : a.updatedAt
    const dateB = sort.field === 'created' ? b.createdAt : b.updatedAt
    const diff = new Date(dateB).getTime() - new Date(dateA).getTime()
    return sort.direction === 'asc' ? -diff : diff
  })
  
  lastState = { notes, query, activeTag, sort }
  cachedResult = list
  return list
}
