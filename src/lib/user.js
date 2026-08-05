// Pseudo-authentication: every visitor gets a random ID + display name on first
// launch, kept in localStorage. Posts and comments carry it so only the original
// author sees edit / delete controls (a secret key is the fallback, see PostDetail).
const ID_KEY = 'notiahub.userId'
const NAME_KEY = 'notiahub.userName'

const ADJECTIVES = [
  'Frostbound', 'Emberlit', 'Silent', 'Wandering', 'Astral',
  'Gilded', 'Storm', 'Crimson', 'Hollow', 'Lucky',
]
const NOUNS = [
  'Voyager', 'Archivist', 'Warden', 'Drifter', 'Alchemist',
  'Sentinel', 'Pathfinder', 'Cartographer', 'Duelist', 'Scribe',
]

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

function read(key, make) {
  let value = localStorage.getItem(key)
  if (!value) {
    value = make()
    localStorage.setItem(key, value)
  }
  return value
}

export const getUserId = () =>
  read(ID_KEY, () => crypto.randomUUID())

export const getUserName = () =>
  read(NAME_KEY, () => `${pick(ADJECTIVES)}${pick(NOUNS)}${Math.floor(Math.random() * 900 + 100)}`)

export const currentUser = () => ({ id: getUserId(), name: getUserName() })

export const isAuthor = (row) => Boolean(row?.user_id) && row.user_id === getUserId()
