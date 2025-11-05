'use client'
import api from '../lib/api'
import { useState } from 'react'

export default function EventCard({ event, onChanged }) {
  const [busy, setBusy] = useState(false)

  async function toggle() {
    setBusy(true)
    const status = event.status === 'SWAPPABLE' ? 'BUSY' : 'SWAPPABLE'
    await api.put('/events/' + event.id, { ...event, status })
    setBusy(false); onChanged && onChanged()
  }

  async function remove() {
    if(!confirm('Delete event?')) return
    await api.delete('/events/' + event.id); onChanged && onChanged()
  }

  return (
    <div className="p-4 bg-white rounded shadow-sm flex justify-between items-center">
      <div>
        <div className="font-medium">{event.title}</div>
        <div className="text-sm text-slate-500">{new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleString()}</div>
        <div className="text-xs mt-1">Status: <span className="font-medium">{event.status}</span></div>
      </div>
      <div className="flex gap-2 items-center">
        <button className="px-3 py-2 border rounded" onClick={toggle} disabled={busy}>{event.status==='SWAPPABLE'?'Make Busy':'Make Swappable'}</button>
        <button className="px-3 py-2 bg-red-600 text-white rounded" onClick={remove}>Delete</button>
      </div>
    </div>
  )
}