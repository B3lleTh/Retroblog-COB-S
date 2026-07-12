// ── Guard ──────────────────────────────────────────────────────────
Auth.requireAuth()

const session = Auth.getSession()
const user = session ? session.user : null

// ── Detectar suspensión/cierre de PC ──────────────────────────────
const MAX_INACTIVITY_MS = 30 * 60 * 1000 // 30 min

function touchActivity() {
  sessionStorage.setItem('bp_last_active', Date.now().toString())
}

function checkInactivity() {
  const last = parseInt(sessionStorage.getItem('bp_last_active') || '0', 10)
  if (last && Date.now() - last > MAX_INACTIVITY_MS) {
    Auth.clearSession()
    window.location.href = 'login.html'
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    checkInactivity()
    touchActivity()
  } else {
    touchActivity()
  }
})

touchActivity()
checkInactivity()

// ── Avatar: initials + consistent hash-based color ─────────────────
function getInitials(nameOrEmail) {
  if (!nameOrEmail) return '?'
  const parts = nameOrEmail.trim().split(/\s+/)
  const first = parts[0]?.[0] || ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] || '')
  return (first + last).toUpperCase()
}

function getAvatarColor(seed) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 55%, 28%)`
}

// ── Poblar datos del usuario ──────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  if (!user) return

  const displayName = user.name || user.email || '?'
  const avatarEl = document.getElementById('avatar-letters')

  avatarEl.textContent = getInitials(displayName)
  avatarEl.style.background = getAvatarColor(displayName)

  document.getElementById('user-name').textContent = displayName
  document.getElementById('user-name-side').textContent = displayName
  document.getElementById('user-email-side').textContent = user.email
  document.getElementById('settings-name').textContent = user.name || '-'
  document.getElementById('settings-email').textContent = user.email
  document.getElementById('user-id').textContent = user.id

  const remember = localStorage.getItem('bp_remember_session') === '1'
  document.getElementById('remember-session-toggle').checked = remember
  document.getElementById('remember-session-toggle').addEventListener('change', (e) => {
    localStorage.setItem('bp_remember_session', e.target.checked ? '1' : '0')
  })

  loadPosts()
})

// ── Tabs ───────────────────────────────────────────────────────────
function switchDashboardTab(tab) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'))
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'))

  document.getElementById('view-' + tab).classList.add('active')
  const navBtn = document.getElementById('tab-' + tab)
  if (navBtn) navBtn.classList.add('active')
}

// ── Logout ─────────────────────────────────────────────────────────
async function doLogout() {
  await Auth.logout()
  sessionStorage.removeItem('bp_last_active')
  window.location.href = 'login.html'
}

// ── Workspace: posts (localStorage por ahora, mientras no exista blog-service) ──
function getPostsKey() {
  return `bp_posts_${user ? user.id : 'anon'}`
}

function loadPosts() {
  const posts = JSON.parse(localStorage.getItem(getPostsKey()) || '[]')
  renderPosts(posts)
  updateStats(posts)
}

function savePosts(posts) {
  localStorage.setItem(getPostsKey(), JSON.stringify(posts))
}

function createPost() {
  const input = document.getElementById('post-title-input')
  const title = input.value.trim()
  if (!title) return

  const posts = JSON.parse(localStorage.getItem(getPostsKey()) || '[]')
  posts.unshift({
    id: crypto.randomUUID(),
    title,
    status: 'draft',
    createdAt: new Date().toISOString()
  })

  savePosts(posts)
  input.value = ''
  renderPosts(posts)
  updateStats(posts)
}

function togglePostStatus(id) {
  const posts = JSON.parse(localStorage.getItem(getPostsKey()) || '[]')
  const post = posts.find(p => p.id === id)
  if (!post) return
  post.status = post.status === 'draft' ? 'published' : 'draft'
  savePosts(posts)
  renderPosts(posts)
  updateStats(posts)
}

function deletePost(id) {
  let posts = JSON.parse(localStorage.getItem(getPostsKey()) || '[]')
  posts = posts.filter(p => p.id !== id)
  savePosts(posts)
  renderPosts(posts)
  updateStats(posts)
}

function renderPosts(posts) {
  const list = document.getElementById('post-list')
  const empty = document.getElementById('empty-state')

  list.innerHTML = ''

  if (posts.length === 0) {
    empty.classList.add('show')
    return
  }
  empty.classList.remove('show')

  posts.forEach(post => {
    const card = document.createElement('div')
    card.className = 'post-card'
    card.innerHTML = `
      <div class="post-info">
        <span class="post-title">${escapeHtml(post.title)}</span>
        <span class="post-meta">${new Date(post.createdAt).toLocaleDateString()}</span>
      </div>
      <span class="post-status ${post.status}">${post.status === 'draft' ? 'Draft' : 'Published'}</span>
      <div class="post-actions">
        <button onclick="togglePostStatus('${post.id}')">${post.status === 'draft' ? 'Publish' : 'Archive'}</button>
        <button class="danger" onclick="deletePost('${post.id}')">Delete</button>
      </div>
    `
    list.appendChild(card)
  })
}

function updateStats(posts) {
  document.getElementById('stat-total').textContent = posts.length
  document.getElementById('stat-published').textContent = posts.filter(p => p.status === 'published').length
  document.getElementById('stat-drafts').textContent = posts.filter(p => p.status === 'draft').length
}

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}