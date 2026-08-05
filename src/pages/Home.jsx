import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, isConfigured } from '../client.js'
import PostCard from '../components/PostCard.jsx'
import Loader from '../components/Loader.jsx'
import { FLAGS, SORT_OPTIONS, GAME_NAME } from '../lib/constants.js'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [orderBy, setOrderBy] = useState('created_at')
  const [flag, setFlag] = useState('')

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function fetchPosts() {
      setLoading(true)

      // Sorting and flag filtering happen in the database; the title search is
      // debounced below and also handed to Postgres via ilike.
      let query = supabase
        .from('posts')
        .select('id, created_at, title, upvotes, flag, repost_of')
        .order(orderBy, { ascending: false })

      if (flag) query = query.eq('flag', flag)
      if (search.trim()) query = query.ilike('title', `%${search.trim()}%`)

      const { data, error: queryError } = await query
      if (cancelled) return

      if (queryError) setError(queryError.message)
      else {
        setError('')
        setPosts(data ?? [])
      }
      setLoading(false)
    }

    const timer = setTimeout(fetchPosts, search ? 300 : 0)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [orderBy, flag, search])

  return (
    <main>
      <div className="toolbar">
        <div className="search">
          <input
            type="search"
            placeholder={`Search ${GAME_NAME} posts by title…`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="control">
          <select value={orderBy} onChange={(e) => setOrderBy(e.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Sort: {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="chips">
        <button className={`chip ${flag === '' ? 'active' : ''}`} onClick={() => setFlag('')}>
          All posts
        </button>
        {FLAGS.map((f) => (
          <button
            key={f}
            className={`chip ${flag === f ? 'active' : ''}`}
            onClick={() => setFlag(flag === f ? '' : f)}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <div className="banner">Could not load posts: {error}</div>}

      {loading ? (
        <Loader label="Loading posts…" />
      ) : posts.length === 0 ? (
        <div className="empty">
          <h3>No posts yet</h3>
          <p>
            {search || flag ? (
              'Nothing matches that filter — try clearing it.'
            ) : (
              <>
                Be the first to start a thread about {GAME_NAME}.{' '}
                <Link to="/create">Create a post</Link>
              </>
            )}
          </p>
        </div>
      ) : (
        <div className="feed">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </main>
  )
}
