'use client'
import { useEffect, useState } from 'react'
import api from '../lib/api'
import EventCard from '../components/EventCard'
import { PlusCircle } from 'lucide-react'

export default function Dashboard() {
  const [events, setEvents] = useState([])
  const [title, setTitle] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    const res = await api.get('/events')
    setEvents(res.data || [])
    setLoading(false)
  }

  useEffect(()=>{ load() },[])

  async function create() {
    await api.post('/events', { title, startTime, endTime })
    setTitle(''); setStartTime(''); setEndTime('')
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Dashboard — My Events</h1>
        <div className="flex gap-2 items-center">
          <button className="inline-flex items-center gap-2 px-3 py-2 bg-white border rounded shadow-sm" onClick={load}>Refresh</button>
        </div>
      </div>

      <section className="mb-6 p-4 bg-white rounded-lg shadow-sm">
        <h2 className="font-medium mb-3">Create Event</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className="border p-2 rounded" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <input className="border p-2 rounded" placeholder="StartTime (ISO)" value={startTime} onChange={e=>setStartTime(e.target.value)} />
          <input className="border p-2 rounded" placeholder="EndTime (ISO)" value={endTime} onChange={e=>setEndTime(e.target.value)} />
        </div>
        <div className="mt-3">
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded" onClick={create}><PlusCircle size={16}/> Create</button>
        </div>
      </section>

      <section>
        <h2 className="font-medium mb-3">Your Events</h2>
        {loading ? <div>Loading...</div> : events.length===0 ? <div className="p-4 bg-white rounded">No events yet</div> :
          <div className="grid gap-4">{events.map(ev=> <EventCard key={ev.id} event={ev} onChanged={load} />)}</div>
        }
      </section>
    </div>
  )
}