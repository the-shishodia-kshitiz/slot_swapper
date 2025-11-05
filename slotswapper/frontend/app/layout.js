import './globals.css'
import Navbar from '../components/Navbar'

export const metadata = {
  title: 'SlotSwapper',
  description: 'Peer-to-peer time-slot swapping'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="max-w-5xl mx-auto p-6">
          {children}
        </main>
      </body>
    </html>
  )
}