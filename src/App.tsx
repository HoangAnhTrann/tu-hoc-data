import { useEffect, useRef, useState } from 'react'
import { HashRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { addMinute } from './lib/db'
import Overview from './pages/Overview'
import { SkillPage, SkillsIndex, TopicPage } from './pages/Learn'
import { TestRunner, TestsIndex } from './pages/Tests'
import Flashcards from './pages/Flashcards'
import { ProjectDetail, ProjectsIndex } from './pages/Projects'
import Settings from './pages/Settings'
import Search from './pages/Search'

const NAV = [
  { to: '/', label: 'Tổng quan', icon: '🏠', end: true },
  { to: '/learn', label: '3 Kỹ năng', icon: '📚' },
  { to: '/tests', label: 'Bài test', icon: '📝' },
  { to: '/flashcards', label: 'Flashcard', icon: '🃏' },
  { to: '/projects', label: 'Project & AI Mentor', icon: '🚀' },
  { to: '/search', label: 'Tìm kiếm', icon: '🔍' },
  { to: '/settings', label: 'Cài đặt', icon: '⚙️' },
]

/** Đếm phút học: mỗi phút tab đang mở và người dùng có thao tác trong 2 phút gần nhất */
function useStudyTimer() {
  const last = useRef(Date.now())
  useEffect(() => {
    const bump = () => (last.current = Date.now())
    const evs = ['keydown', 'mousedown', 'scroll', 'touchstart']
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }))
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last.current < 120000) addMinute()
    }, 60000)
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump))
      clearInterval(t)
    }
  }, [])
}

function Layout() {
  useStudyTimer()
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  useEffect(() => { setMenu(false) }, [loc.pathname])

  return (
    <div className="min-h-screen lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
        <NavLink to="/" className="mb-6 flex items-center gap-2 px-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">D</span>
          <span>
            <span className="block font-bold leading-tight">Tự học Data</span>
            <span className="block text-xs text-slate-500">Python · SQL · Excel/VBA</span>
          </span>
        </NavLink>
        <nav className="space-y-1">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
              <span>{n.icon}</span>{n.label}
            </NavLink>
          ))}
        </nav>
        <p className="absolute bottom-4 left-4 right-4 text-[11px] leading-snug text-slate-400">Miễn phí 100%. Tiến độ lưu trên trình duyệt của bạn.</p>
      </aside>
      {menu && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setMenu(false)} />}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-2.5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <button className="btn-ghost px-2.5 lg:hidden" onClick={() => setMenu(true)} aria-label="Mở menu">☰</button>
          <form className="flex-1" onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`) }}>
            <input className="input max-w-md" placeholder="🔍 Tìm bài học, bài tập, flashcard..." value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <button
            className="btn-ghost px-2.5"
            aria-label="Đổi giao diện sáng/tối"
            onClick={() => {
              const dark = document.documentElement.classList.toggle('dark')
              const s = JSON.parse(localStorage.getItem('thd-settings') || '{}')
              localStorage.setItem('thd-settings', JSON.stringify({ ...s, theme: dark ? 'dark' : 'light' }))
              window.dispatchEvent(new Event('thd-settings'))
            }}
          >
            🌓
          </button>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/learn" element={<SkillsIndex />} />
            <Route path="/learn/:skillId" element={<SkillPage />} />
            <Route path="/learn/:skillId/:topicId" element={<TopicPage />} />
            <Route path="/tests" element={<TestsIndex />} />
            <Route path="/tests/:testId" element={<TestRunner key={loc.pathname} />} />
            <Route path="/flashcards" element={<Flashcards />} />
            <Route path="/projects" element={<ProjectsIndex />} />
            <Route path="/projects/:projectId" element={<ProjectDetail />} />
            <Route path="/search" element={<Search />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<p>Không tìm thấy trang.</p>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  )
}
