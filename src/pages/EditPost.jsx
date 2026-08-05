import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, isConfigured } from '../client.js'
import Loader from '../components/Loader.jsx'
import ImageField from '../components/ImageField.jsx'
import { FLAGS } from '../lib/constants.js'
import { isAuthor } from '../lib/user.js'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [secretInput, setSecretInput] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [secretError, setSecretError] = useState('')

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      const { data, error: queryError } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (cancelled) return

      if (queryError || !data) {
        setError(queryError?.message || 'That post does not exist.')
      } else {
        setPost(data)
        setForm({
          title: data.title ?? '',
          content: data.content ?? '',
          image_url: data.image_url ?? '',
          video_url: data.video_url ?? '',
          flag: data.flag ?? '',
          secret_key: data.secret_key ?? '',
        })
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('A title is required.')
      return
    }

    setSaving(true)
    setError('')

    const { error: updateError } = await supabase
      .from('posts')
      .update({
        title: form.title.trim(),
        content: form.content.trim() || null,
        image_url: form.image_url.trim() || null,
        video_url: form.video_url.trim() || null,
        flag: form.flag || null,
        secret_key: form.secret_key.trim() || null,
      })
      .eq('id', post.id)

    setSaving(false)

    if (updateError) setError(updateError.message)
    else navigate(`/post/${post.id}`)
  }

  if (loading) return <Loader label="Loading post…" />

  if (!post) {
    return (
      <div className="empty">
        <h3>{error || 'Post not found'}</h3>
        <Link to="/">Back to the feed</Link>
      </div>
    )
  }

  const ownerless = !post.user_id && !post.secret_key
  const canManage = isAuthor(post) || unlocked || ownerless

  if (!canManage) {
    return (
      <main className="center-narrow">
        <h1 style={{ fontSize: 24 }}>This post is locked</h1>
        {post.secret_key ? (
          <form
            className="card"
            onSubmit={(e) => {
              e.preventDefault()
              if (secretInput && secretInput === post.secret_key) setUnlocked(true)
              else setSecretError('That secret key does not match.')
            }}
          >
            <div className="field">
              <label htmlFor="secret">Enter the secret key set when the post was created</label>
              <input
                id="secret"
                type="password"
                value={secretInput}
                onChange={(e) => setSecretInput(e.target.value)}
              />
            </div>
            {secretError && <p className="error-text">{secretError}</p>}
            <button className="btn primary" type="submit">
              Unlock
            </button>
          </form>
        ) : (
          <div className="card">
            <p style={{ marginTop: 0 }}>
              Only the original author can edit this post, and no secret key was set.
            </p>
            <Link className="btn" to={`/post/${post.id}`}>
              Back to the post
            </Link>
          </div>
        )}
      </main>
    )
  }

  return (
    <main className="center-narrow">
      <h1 style={{ fontSize: 26, marginTop: 0 }}>Edit post</h1>
      <form className="card" onSubmit={handleSubmit}>
        {error && <p className="error-text">{error}</p>}

        <div className="field">
          <label htmlFor="title">Title *</label>
          <input id="title" value={form.title} onChange={update('title')} required />
        </div>

        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea id="content" value={form.content} onChange={update('content')} />
        </div>

        <ImageField
          value={form.image_url}
          onChange={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
        />

        <div className="field">
          <label htmlFor="video_url">Video URL</label>
          <input id="video_url" value={form.video_url} onChange={update('video_url')} />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="flag">Flag</label>
            <select id="flag" value={form.flag} onChange={update('flag')}>
              <option value="">No flag</option>
              {FLAGS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="secret_key">Secret key</label>
            <input id="secret_key" value={form.secret_key} onChange={update('secret_key')} />
          </div>
        </div>

        <div className="row" style={{ marginTop: 4 }}>
          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <Link className="btn ghost" to={`/post/${post.id}`}>
            Cancel
          </Link>
        </div>
      </form>
    </main>
  )
}
