'use client'
import { useEffect, useState } from 'react'
import api from '../../lib/api'

export default function Requests() {
  const [data, setData] = useState({incoming:[], outgoing:[]})

  async function load(){ const r = await api.get('/swap-requests'); setData(r.data || {incoming:[], outgoing:[]}) }

  useEffect(()=>{ load() },[])

  async function respond(id, accept) {
    await api.post('/swap-response/'+id, { accept })
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Requests</h1>
        <button className="px-3 py-2 bg-white border rounded" onClick={load}>Refresh</button>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="font-medium mb-2">Incoming</h3>
          {data.incoming.length===0 && <div>No incoming requests</div>}
          {data.incoming.map(r=> (
            <div key={r.id} className="p-3 border rounded mb-2">
              <div>From: {r.fromUserId}</div>
              <div>Offered mySlot: {r.mySlotId} — theirSlot: {r.theirSlotId}</div>
              <div className="mt-2 flex gap-2">
                <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={()=>respond(r.id,true)}>Accept</button>
                <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={()=>respond(r.id,false)}>Reject</button>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white p-4 rounded shadow-sm">
          <h3 className="font-medium mb-2">Outgoing</h3>
          {data.outgoing.length===0 && <div>No outgoing requests</div>}
          {data.outgoing.map(r=> (
            <div key={r.id} className="p-3 border rounded mb-2">
              <div>To: {r.toUserId}</div>
              <div>mySlot: {r.mySlotId} — theirSlot: {r.theirSlotId}</div>
              <div>Status: {r.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}