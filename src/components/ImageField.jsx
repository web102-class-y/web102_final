import { useRef, useState } from 'react'
import { supabase } from '../client.js'

export const BUCKET = 'post-images'

// Lets the user either paste an external image URL or upload a file from their
// machine, which goes to a public Supabase Storage bucket and comes back as a URL.
export default function ImageField({ value, onChange }) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const inputRef = useRef(null)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')

    const path = `${crypto.randomUUID()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })

    if (error) {
      setUploadError(
        `${error.message} — make sure a public bucket named "${BUCKET}" exists in Supabase Storage.`
      )
    } else {
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
      onChange(data.publicUrl)
    }

    setUploading(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="field">
      <label htmlFor="image_url">
        Image <span className="hint">(optional — paste a URL or upload a file)</span>
      </label>
      <input
        id="image_url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://…/screenshot.png"
      />

      <div className="row" style={{ alignItems: 'center', marginTop: 6 }}>
        <button
          type="button"
          className="btn"
          style={{ flex: '0 0 auto' }}
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : 'Upload from my computer'}
        </button>
        {value && (
          <button
            type="button"
            className="btn ghost"
            style={{ flex: '0 0 auto' }}
            onClick={() => onChange('')}
          >
            Clear
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        style={{ display: 'none' }}
      />

      {uploadError && <p className="error-text" style={{ marginTop: 8 }}>{uploadError}</p>}

      {value && (
        <img
          src={value}
          alt="Preview"
          style={{
            marginTop: 10,
            width: '100%',
            borderRadius: 10,
            border: '1px solid var(--border)',
          }}
        />
      )}
    </div>
  )
}
