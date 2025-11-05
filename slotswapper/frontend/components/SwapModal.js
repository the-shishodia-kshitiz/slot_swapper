'use client'
import { useState } from 'react'
import api from '../lib/api'

export default function SwapModal({ theirSlot, mySlots, onClose }) {
  const [selected, setSelected] = useState(null)
  const swappables = mySlots.filter(s=>s.status==='SWAPPABLE')

  async function send() {
    if(!selected) return alert('Choose one of your swappable slots')
    await api.post('/swap-request', { mySlotId: selected.id, theirSlotId: theirSlot.id })
    alert('Request sent')
    onClose && onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4">
      <div className="bg-white rounded max-w-xl w-full p-6">
        <h3 className="text-lg font-semibold mb-2">Request swap with {theirSlot.title}</h3>
        <div className="mb-3 text-sm text-slate-600">Pick one of your SWAPPABLE slots to offer</div>
        <div className="grid gap-2 max-h-64 overflow-auto mb-4">
          {swappables.length===0 && <div className="p-3 border rounded">You have no swappable slots. Mark an event as SWAPPABLE first.</div>}
          {swappables.map(s=> (
            <div key={s.id} className={'p-3 border rounded cursor-pointer '+(selected && selected.id===s.id ? 'bg-slate-100' : '')} onClick={()=>setSelected(s)}>
              <div className="font-medium">{s.title}</div>
              <div className="text-sm text-slate-500">{new Date(s.startTime).toLocaleString()}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-2 justify-end">
          <button className="px-3 py-2 border rounded" onClick={onClose}>Cancel</button>
          <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={send}>Send Request</button>
        </div>
      </div>
    </div>
  )
}