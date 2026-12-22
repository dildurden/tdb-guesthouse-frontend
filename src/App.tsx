import { NavLink, Route, Routes } from "react-router-dom";
import LanguageSwitch from "./components/LanguageSwitch";
import { useI18n } from "./i18n/context";
import BookRooms from "./pages/BookRooms";
import MyBookings from "./pages/MyBookings";

// Tabs sit on the bottom edge of the banner; the active tab takes the page colour
// so it looks joined to the content below it.
const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative -mb-1 rounded-t-lg px-4 pb-3 pt-2 font-semibold transition-colors ${
    isActive ? "bg-paper text-crimson" : "text-white/90 hover:bg-white/10"
  }`;

export default function App() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen">
      <header className="on-dark border-b-4 border-gold bg-crimson text-white">
        <div className="mx-auto max-w-2xl px-4 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold leading-snug">{t.appTitle}</h1>
            <LanguageSwitch />
          </div>
          <nav aria-label={t.navLabel} className="mt-5 flex gap-1">
            <NavLink to="/" end className={linkClass}>
              {t.navBook}
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              {t.navBookings}
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-16 pt-8">
        <Routes>
          <Route path="/" element={<BookRooms />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="*" element={<p>{t.pageNotFound}</p>} />
        </Routes>
      </main>
    </div>
  );
}
