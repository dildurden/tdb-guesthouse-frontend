import { NavLink, Route, Routes } from 'react-router-dom'
import BookRooms from './pages/BookRooms'
import MyBookings from './pages/MyBookings'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-semibold underline' : 'underline'

export default function App() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold">Guest house booking</h1>
        <nav aria-label="Main" className="flex gap-4">
          <NavLink to="/" end className={linkClass}>
            Book a room
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            My bookings
          </NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<BookRooms />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </div>
  )
}
