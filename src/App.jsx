import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import CreatePost from './pages/CreatePost.jsx'
import EditPost from './pages/EditPost.jsx'
import PostDetail from './pages/PostDetail.jsx'
import { isConfigured } from './client.js'
import { APP_NAME, GAME_NAME } from './lib/constants.js'
import { getUserName } from './lib/user.js'

const THEMES = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'sakura', label: 'Sakura' },
]

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('notiahub.theme') || 'dark')
  const userName = getUserName()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('notiahub.theme', theme)
  }, [theme])

  const cycleTheme = () => {
    const i = THEMES.findIndex((t) => t.value === theme)
    setTheme(THEMES[(i + 1) % THEMES.length].value)
  }

  const currentLabel = THEMES.find((t) => t.value === theme)?.label ?? 'Dark'

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <span>{APP_NAME}</span>
          <small>the {GAME_NAME} forum</small>
        </Link>
        <div className="spacer" />
        <button className="btn ghost" onClick={cycleTheme} title="Switch color scheme">
          Theme: {currentLabel}
        </button>
        <Link to="/create" className="btn primary">
          New post
        </Link>
      </header>

      {!isConfigured && (
        <div className="banner">
          <strong>Supabase is not connected yet.</strong> Add your project URL and anon key to{' '}
          <code>.env</code> (<code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>),
          then restart <code>npm run dev</code>.
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<CreatePost />} />
        <Route path="/post/:id" element={<PostDetail />} />
        <Route path="/post/:id/edit" element={<EditPost />} />
        <Route
          path="*"
          element={
            <div className="empty">
              <h3>404 — nothing here</h3>
              <p>
                <Link to="/">Back to the feed</Link>
              </p>
            </div>
          }
        />
      </Routes>

      <p className="empty" style={{ paddingBottom: 0, fontSize: 13 }}>
        You are posting as <strong>{userName}</strong>
      </p>
    </div>
  )
}
