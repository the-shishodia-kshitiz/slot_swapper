'use client'
import { useState } from 'react'
import api from '../../lib/api'
import { useRouter } from 'next/navigation'

export default function Signup() {
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [password,setPassword]=useState('')
  const router = useRouter()

  async function submit() {
    const res = await api.post('/signup', { name, email, password })
    if(res.data && res.data.token) {
      localStorage.setItem('token', res.data.token); router.push('/')
    } else { alert(res.error || 'Signup failed') }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Sign up</h2>
      <input className="w-full border p-2 rounded mb-2" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input className="w-full border p-2 rounded mb-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full border p-2 rounded mb-4" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={submit}>Create account</button>
        <a className="px-4 py-2 border rounded" href="/login">Login</a>
      </div>
    </div>
  )
}