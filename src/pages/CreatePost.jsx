import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../client.js'
import ImageField from '../components/ImageField.jsx'
import { FLAGS, GAME_NAME } from '../lib/constants.js'
import { currentUser } from '../lib/user.js'

const EMPTY = {
  title: '',
  content: '',
  image_url: '',
  video_url: '',
  flag: '',
  secret_key: '',
  repost_of: '',
}

export default function CreatePost() {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('A title is required.')
      return
    }

    setSaving(true)
    setError('')

    const user = currentUser()
    const { data, error: insertError } = await supabase
      .from('posts')
      .insert({
        title: form.title.trim(),
        content: form.content.trim() || null,
        image_url: form.image_url.trim() || null,
        video_url: form.video_url.trim() || null,
        flag: form.flag || null,
        secret_key: form.secret_key.trim() || null,
        repost_of: form.repost_of.trim() ? Number(form.repost_of.trim()) : null,
        user_id: user.id,
        user_name: user.name,
      })
      .select()
      .single()

    setSaving(false)

    if (insertError) setError(insertError.message)
    else navigate(`/post/${data.id}`)
  }

  return (
    <main className="center-narrow">
      <h1 style={{ fontSize: 26, marginTop: 0 }}>Create a post</h1>
      <form className="card" onSubmit={handleSubmit}>
        {error && <p className="error-text">{error}</p>}

        <div className="field">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            value={form.title}
            onChange={update('title')}
            placeholder={`What do you want to discuss about ${GAME_NAME}?`}
            required
          />
        </div>

        <div className="field">
          <label htmlFor="content">Content <span className="hint">(optional)</span></label>
          <textarea
            id="content"
            value={form.content}
            onChange={update('content')}
            placeholder="Share your build, question, or story…"
          />
        </div>

        <ImageField
          value={form.image_url}
          onChange={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
        />

        <div className="field">
          <label htmlFor="video_url">Video URL <span className="hint">(optional — YouTube or Vimeo)</span></label>
          <input
            id="video_url"
            value={form.video_url}
            onChange={update('video_url')}
            placeholder="https://www.youtube.com/watch?v=…"
          />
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
            <label htmlFor="repost_of">Repost of post ID <span className="hint">(optional)</span></label>
            <input
              id="repost_of"
              type="number"
              min="1"
              value={form.repost_of}
              onChange={update('repost_of')}
              placeholder="e.g. 12"
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="secret_key">
            Secret key <span className="hint">(optional — also lets you edit this post from another device)</span>
          </label>
          <input
            id="secret_key"
            value={form.secret_key}
            onChange={update('secret_key')}
            placeholder="something only you know"
          />
        </div>

        <div className="row" style={{ marginTop: 4 }}>
          <button className="btn primary" type="submit" disabled={saving}>
            {saving ? 'Posting…' : 'Post to the hub'}
          </button>
          <Link className="btn ghost" to="/">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  )
}
