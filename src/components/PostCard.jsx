import { Link } from 'react-router-dom'
import { timeAgo } from '../lib/format'

// The feed intentionally shows only creation time, title and upvote count.
// Body text, images and comments live on the individual post page.
export default function PostCard({ post }) {
  return (
    <Link to={`/post/${post.id}`} className="post-card">
      <div className="votes">
        <strong>{post.upvotes ?? 0}</strong>
        <span>upvotes</span>
      </div>
      <div>
        <h3>{post.title}</h3>
        <div className="meta">
          <span>posted {timeAgo(post.created_at)}</span>
          {post.flag && <span className="tag">{post.flag}</span>}
          {post.repost_of && <span className="tag">repost</span>}
        </div>
      </div>
    </Link>
  )
}
