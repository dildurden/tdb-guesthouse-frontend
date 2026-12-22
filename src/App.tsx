import { NavLink, Route, Routes } from 'react-router-dom'
import LanguageSwitch from './components/LanguageSwitch'
import { useI18n } from './i18n/context'
import BookRooms from './pages/BookRooms'
import MyBookings from './pages/MyBookings'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'font-semibold underline' : 'underline'

export default function App() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">{t.appTitle}</h1>
          <LanguageSwitch />
        </div>
        <nav aria-label={t.navLabel} className="flex gap-4">
          <NavLink to="/" end className={linkClass}>
            {t.navBook}
          </NavLink>
          <NavLink to="/bookings" className={linkClass}>
            {t.navBookings}
          </NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<BookRooms />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="*" element={<p>{t.pageNotFound}</p>} />
        </Routes>
      </main>
    </div>
  )
}
