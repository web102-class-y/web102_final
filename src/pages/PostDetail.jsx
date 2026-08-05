import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase, isConfigured } from '../client.js'
import Loader from '../components/Loader.jsx'
import { fullDate, timeAgo, toEmbedUrl } from '../lib/format.js'
import { currentUser, isAuthor } from '../lib/user.js'

export default function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [parent, setParent] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [voting, setVoting] = useState(false)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [secretInput, setSecretInput] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [secretError, setSecretError] = useState('')

  const loadComments = useCallback(async () => {
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', id)
      .order('created_at', { ascending: true })
    setComments(data ?? [])
  }, [id])

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    let cancelled = false

    async function load() {
      setLoading(true)
      const { data, error: queryError } = await supabase
        .from('posts')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (cancelled) return

      if (queryError) {
        setError(queryError.message)
        setLoading(false)
        return
      }
      if (!data) {
        setError('That post does not exist (or was deleted).')
        setLoading(false)
        return
      }

      setPost(data)

      // A repost links to the post it references, forming a thread.
      if (data.repost_of) {
        const { data: referenced } = await supabase
          .from('posts')
          .select('id, title, content, created_at, user_name')
          .eq('id', data.repost_of)
          .maybeSingle()
        if (!cancelled) setParent(referenced ?? null)
      } else {
        setParent(null)
      }

      await loadComments()
      if (!cancelled) setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, loadComments])

  // Pseudo-authentication: the original author (random user ID stored locally)
  // manages the post directly; anyone else needs the secret key it was created with.
  const ownerless = post && !post.user_id && !post.secret_key
  const canManage = Boolean(post && (isAuthor(post) || unlocked || ownerless))

  async function handleUpvote() {
    setVoting(true)
    const { data, error: voteError } = await supabase
      .from('posts')
      .update({ upvotes: (post.upvotes ?? 0) + 1 })
      .eq('id', post.id)
      .select()
      .single()
    setVoting(false)
    if (!voteError && data) setPost(data)
  }

  async function handleDeletePost() {
    if (!window.confirm('Delete this post and all of its comments? This cannot be undone.')) return
    const { error: deleteError } = await supabase.from('posts').delete().eq('id', post.id)
    if (deleteError) setError(deleteError.message)
    else navigate('/')
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!draft.trim()) return

    setPosting(true)
    const user = currentUser()
    const { error: insertError } = await supabase.from('comments').insert({
      post_id: post.id,
      content: draft.trim(),
      user_id: user.id,
      user_name: user.name,
    })
    setPosting(false)

    if (insertError) setError(insertError.message)
    else {
      setDraft('')
      await loadComments()
    }
  }

  async function handleDeleteComment(comment) {
    if (!window.confirm('Delete this comment?')) return
    await supabase.from('comments').delete().eq('id', comment.id)
    await loadComments()
  }

  function handleUnlock(e) {
    e.preventDefault()
    if (secretInput && secretInput === post.secret_key) {
      setUnlocked(true)
      setSecretError('')
    } else {
      setSecretError('That secret key does not match.')
    }
  }

  if (loading) return <Loader label="Loading post…" />

  if (error && !post) {
    return (
      <div className="empty">
        <h3>{error}</h3>
        <Link to="/">Back to the feed</Link>
      </div>
    )
  }

  const embed = toEmbedUrl(post.video_url)

  return (
    <main className="detail">
      <Link to="/" className="btn ghost" style={{ marginBottom: 20 }}>
        Back to feed
      </Link>

      {error && <div className="banner">{error}</div>}

      <article className="card">
        <h1>{post.title}</h1>
        <div className="meta">
          <span title={fullDate(post.created_at)}>{timeAgo(post.created_at)}</span>
          <span>· by {post.user_name || 'anonymous'}</span>
          {post.flag && <span className="tag">{post.flag}</span>}
          <span className="tag">#{post.id}</span>
        </div>

        {parent && (
          <Link to={`/post/${parent.id}`} className="repost">
            <div className="label">Reposted from #{parent.id}</div>
            <h4>{parent.title}</h4>
            <div className="meta" style={{ marginBottom: 0 }}>
              by {parent.user_name || 'anonymous'} · {timeAgo(parent.created_at)}
            </div>
          </Link>
        )}
        {post.repost_of && !parent && (
          <div className="repost">
            <div className="label">Reposted from #{post.repost_of}</div>
            <h4>That original post is no longer available.</h4>
          </div>
        )}

        {post.content && <div className="body">{post.content}</div>}

        {post.image_url && (
          <img className="post-image" src={post.image_url} alt={post.title} />
        )}

        {embed && (
          <div className="video-wrap">
            <iframe
              src={embed}
              title={`${post.title} video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
        {post.video_url && !embed && (
          <p>
            <a href={post.video_url} target="_blank" rel="noreferrer">
              Watch the linked video
            </a>
          </p>
        )}

        <div className="actions">
          <button className="btn primary" onClick={handleUpvote} disabled={voting}>
            Upvote ({post.upvotes ?? 0})
          </button>
          {canManage && (
            <>
              <Link className="btn" to={`/post/${post.id}/edit`}>
                Edit
              </Link>
              <button className="btn danger" onClick={handleDeletePost}>
                Delete
              </button>
            </>
          )}
        </div>

        {!canManage && post.secret_key && (
          <form className="row" onSubmit={handleUnlock} style={{ marginTop: 16 }}>
            <input
              type="password"
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              placeholder="Author? Enter the secret key to edit or delete"
            />
            <button className="btn" type="submit" style={{ flex: '0 0 auto' }}>
              Unlock
            </button>
            {secretError && <p className="error-text" style={{ flexBasis: '100%' }}>{secretError}</p>}
          </form>
        )}
      </article>

      <h2 className="section-title">
        Comments {comments.length > 0 && <span className="tag">{comments.length}</span>}
      </h2>

      <form className="card" onSubmit={handleAddComment} style={{ marginBottom: 16 }}>
        <div className="field" style={{ marginBottom: 12 }}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a comment…"
            style={{ minHeight: 90 }}
          />
        </div>
        <button className="btn primary" type="submit" disabled={posting || !draft.trim()}>
          {posting ? 'Posting…' : 'Comment'}
        </button>
      </form>

      {comments.length === 0 ? (
        <p className="empty" style={{ padding: '20px 0' }}>
          No comments yet — start the discussion.
        </p>
      ) : (
        <div className="comments">
          {comments.map((comment) => (
            <div className="comment" key={comment.id}>
              <div style={{ flex: 1 }}>
                <span className="who">{comment.user_name || 'anonymous'}</span>{' '}
                <span className="when">· {timeAgo(comment.created_at)}</span>
                <p>{comment.content}</p>
              </div>
              {(isAuthor(comment) || canManage) && (
                <button
                  className="del"
                  title="Delete comment"
                  onClick={() => handleDeleteComment(comment)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
