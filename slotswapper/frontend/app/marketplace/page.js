'use client'
import { useEffect, useState } from 'react'
import api from '../../lib/api'
import SwapModal from '../../components/SwapModal'

export default function Marketplace() {
  const [slots, setSlots] = useState([])
  const [mySlots, setMySlots] = useState([])
  const [selected, setSelected] = useState(null)

  async function load() {
    const s = await api.get('/swappable-slots'); setSlots(s.data || [])
    const m = await api.get('/events'); setMySlots(m.data || [])
  }

  useEffect(()=>{ load() },[])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Marketplace</h1>
        <button className="px-3 py-2 bg-white border rounded" onClick={load}>Refresh</button>
      </div>

      <div className="grid gap-4">
        {slots.length===0 && <div className="p-4 bg-white rounded">No swappable slots currently</div>}
        {slots.map(s=> (
          <div key={s.id} className="p-4 bg-white rounded shadow-sm flex justify-between items-center">
            <div>
              <div className="font-medium">{s.title}</div>
              <div className="text-sm text-slate-500">{new Date(s.startTime).toLocaleString()} - {new Date(s.endTime).toLocaleString()}</div>
              <div className="text-sm text-slate-400">Owner: {s.User ? s.User.name : s.userId}</div>
            </div>
            <div>
              <button className="px-3 py-2 bg-indigo-600 text-white rounded" onClick={()=>setSelected(s)}>Request Swap</button>
            </div>
          </div>
        ))}
      </div>

      {selected && <SwapModal theirSlot={selected} mySlots={mySlots} onClose={()=>{ setSelected(null); load(); }} />}
    </div>
  )
}