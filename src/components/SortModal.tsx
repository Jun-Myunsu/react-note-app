
import { useEffect, useRef, useState } from 'react'
import { SortOption } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  value: SortOption
  onChange: (s: SortOption) => void
}

export default function SortModal({ open, onClose, value, onChange }: Props) {
  const [local, setLocal] = useState<SortOption>(value)
  useEffect(() => { setLocal(value) }, [value])

  const dialogRef = useRef<HTMLDialogElement | null>(null)
  useEffect(() => { open ? dialogRef.current?.showModal() : dialogRef.current?.close() }, [open])

  return (
    <dialog ref={dialogRef}>
      <div className="modal">
        <div className="header" style={{ display:'flex', justifyContent:'space-between' }}>
          정렬
          <button className="btn" onClick={() => onChange({ field: 'updated', direction: 'desc' })}>기본값</button>
        </div>
        <div className="body">
          <div style={{ fontWeight:700 }}>PRIORITY</div>
          <div className="row" style={{ margin:'8px 0 16px' }}>
            <label><input type="radio" name="p" checked={local.field==='priority' && local.direction==='asc'} onChange={() => setLocal({ field:'priority', direction:'asc' })}/> Low to High</label>
            <label style={{ marginLeft:12 }}><input type="radio" name="p" checked={local.field==='priority' && local.direction==='desc'} onChange={() => setLocal({ field:'priority', direction:'desc' })}/> High to Low</label>
          </div>
          <div style={{ fontWeight:700 }}>DATE</div>
          <div className="row" style={{ margin:'8px 0' }}>
            <label><input type="radio" name="d" checked={local.field==='updated' && local.direction==='desc'} onChange={() => setLocal({ field:'updated', direction:'desc' })}/> Sort by Latest</label>
          </div>
          <div className="row">
            <label><input type="radio" name="d" checked={local.field==='created' && local.direction==='desc'} onChange={() => setLocal({ field:'created', direction:'desc' })}/> Sort by Created</label>
            <label style={{ marginLeft:12 }}><input type="radio" name="d" checked={local.field==='updated' && local.direction==='asc'} onChange={() => setLocal({ field:'updated', direction:'asc' })}/> Sort by Oldest</label>
          </div>
        </div>
        <div className="actions">
          <button className="btn" onClick={onClose}>닫기</button>
          <button className="btn primary" onClick={() => { onChange(local); onClose(); }}>적용</button>
        </div>
      </div>
    </dialog>
  )
}
