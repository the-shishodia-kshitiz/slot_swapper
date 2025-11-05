'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, Grid, Swap, LogOut } from 'lucide-react'

export default function Navbar(){
  const router = useRouter()
  const pathname = usePathname()
  function logout(){ localStorage.removeItem('token'); router.push('/login') }
  return (
    <nav className="bg-white border-b">
      <div className="max-w-5xl mx-auto flex items-center justify-between py-4 px-6">
        <div className="flex items-center gap-4">
          <img src="/logo.svg" alt="logo" className="w-10 h-10"/>
          <div className="font-semibold">SlotSwapper</div>
        </div>
        <div className="flex items-center gap-3">
          <Link className={'px-3 py-2 rounded '+(pathname=='/'?'bg-slate-100':'') } href="/">Dashboard</Link>
          <Link className={'px-3 py-2 rounded '+(pathname.startsWith('/marketplace')?'bg-slate-100':'') } href="/marketplace">Marketplace</Link>
          <Link className={'px-3 py-2 rounded '+(pathname.startsWith('/requests')?'bg-slate-100':'') } href="/requests">Requests</Link>
          <button onClick={logout} className="px-3 py-2 rounded border">Logout</button>
        </div>
      </div>
    </nav>
  )
}