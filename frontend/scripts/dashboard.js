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

async function loadPosts() {
  try {
    const blogs = await BlogAPI.getMyBlogs();
    renderPosts(blogs);
    updateStats(blogs);
  } catch (err) {
    showToast(err.data?.error || 'Could not load your posts.');
  }
}

async function createPost() {
  const input = document.getElementById('post-title-input');
  const title = input.value.trim();

  if (!title) {
    showToast('Please enter a title before creating a post.');
    input.focus();
    return;
  }

  try {
    await BlogAPI.createBlog({ title });
    input.value = '';
    showToast('Post created successfully.', 'success');
    loadPosts();
  } catch (err) {
    if (err.status === 403) {
      showToast(err.data?.error || 'You reached your blog limit.');
    } else {
      showToast(err.data?.error || 'Could not create the post.');
    }
  }
}

async function togglePostStatus(id, currentStatus) {
  try {
    const newStatus = currentStatus === 'draft' ? 'published' : 'draft';
    await BlogAPI.updateBlog(id, { status: newStatus });
    showToast(newStatus === 'published' ? 'Post published successfully.' : 'Post archived.', 'success');
    loadPosts();
  } catch (err) {
    showToast(err.data?.error || 'Could not update the post status.');
  }
}

async function deletePost(id) {
  try {
    await BlogAPI.deleteBlog(id);
    showToast('Post deleted successfully.', 'success');
    loadPosts();
  } catch (err) {
    showToast(err.data?.error || 'Could not delete the post.');
  }
}

function editPost(id) {
  window.location.href = `/editor?blogId=${id}`;
}

function renderPosts(posts) {
  const list = document.getElementById('post-list');
  const empty = document.getElementById('empty-state');
  list.innerHTML = '';

  if (!posts || posts.length === 0) {
    empty.classList.add('show');
    return;
  }
  empty.classList.remove('show');

  posts.forEach(post => {
    const card = document.createElement('div');
    card.className = 'post-card';
   const thumbHtml = post.cover_url
      ? `<img src="${post.cover_url}" class="post-thumb" alt="" loading="lazy">`
      : `<div class="post-thumb post-thumb--empty">No cover</div>`;

    card.innerHTML = `
      ${thumbHtml}
      <div class="post-info">
        <span class="post-title">${escapeHtml(post.title)}</span>
        <span class="post-meta">${new Date(post.created_at).toLocaleDateString()}</span>
      </div>
      <span class="post-status ${post.status}">${post.status === 'draft' ? 'Draft' : 'Published'}</span>
      <div class="post-actions">
        <button onclick="editPost('${post.id}')">Edit</button>
        <button onclick="togglePostStatus('${post.id}', '${post.status}')">${post.status === 'draft' ? 'Publish' : 'Archive'}</button>
        <button class="danger" onclick="deletePost('${post.id}')">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function updateStats(posts) {
  document.getElementById('stat-total').textContent = posts.length;
  document.getElementById('stat-published').textContent = posts.filter(p => p.status === 'published').length;
  document.getElementById('stat-drafts').textContent = posts.filter(p => p.status === 'draft').length;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}