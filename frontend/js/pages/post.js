const GATEWAY_URL = 'http://localhost:3000';

const loadingEl = document.getElementById('post-loading');
const notFoundEl = document.getElementById('post-not-found');
const contentEl = document.getElementById('post-content');

const coverEl = document.getElementById('post-cover');
const coverWrapEl = document.querySelector('.post-article__cover-wrap');
const tagsEl = document.getElementById('post-tags');
const titleEl = document.getElementById('post-title');
const descriptionEl = document.getElementById('post-description');
const dateEl = document.getElementById('post-date');
const bodyEl = document.getElementById('post-body');

function getSlugFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('slug');
}

function showNotFound() {
  loadingEl.hidden = true;
  contentEl.hidden = true;
  notFoundEl.hidden = false;
}

function showContent() {
  loadingEl.hidden = true;
  notFoundEl.hidden = true;
  contentEl.hidden = false;
}

function renderPost(post) {
  // Portada (opcional: puede que un post no tenga cover_url)
  if (post.cover_url) {
    coverEl.src = post.cover_url;
    coverEl.alt = post.title;
    coverWrapEl.hidden = false;
  } else {
    coverWrapEl.hidden = true;
  }

  // Tags
  tagsEl.innerHTML = '';
  (post.tags || []).forEach(tag => {
    const pill = document.createElement('span');
    pill.className = 'post-article__tag';
    pill.textContent = tag;
    tagsEl.appendChild(pill);
  });

  titleEl.textContent = post.title;
  descriptionEl.textContent = post.description || '';
  descriptionEl.hidden = !post.description;

  const date = new Date(post.created_at);
  dateEl.textContent = date.toLocaleDateString('es-MX', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  // ⚠️ PENDIENTE DE SEGURIDAD: content_html viene directo de CKEditor sin
  // sanitizar (sanitize-html sigue pendiente en el backend, marcado en el
  // contexto del proyecto). Insertarlo aquí con innerHTML es un vector de
  // XSS real en una vista PÚBLICA (a diferencia del editor, donde solo el
  // dueño ve su propio contenido). No lanzar a producción/demo sin resolver
  // esto — ya sea sanitizando en blog-service antes de guardar, o aquí en
  // el cliente con una librería como DOMPurify antes de este innerHTML.
  bodyEl.innerHTML = post.content_html || '';

  showContent();
}

async function loadPost() {
  const slug = getSlugFromUrl();

  if (!slug) {
    showNotFound();
    return;
  }

  try {
    const res = await fetch(`${GATEWAY_URL}/blog/public/${encodeURIComponent(slug)}`);

    if (!res.ok) {
      showNotFound();
      return;
    }

    const post = await res.json();
    renderPost(post);
  } catch (err) {
    console.error('Error al cargar la publicación:', err);
    showNotFound();
  }
}

loadPost();

// ---------- Navbar: estado según sesión ----------
function renderNavbarActions() {
  const actionsEl = document.getElementById('navbar-actions');

  if (window.Auth && Auth.isLoggedIn()) {
    actionsEl.innerHTML = `
      <a href="/dashboard.html" class="btn btn-ghost btn-sm">Ir al dashboard</a>
    `;
  } else {
    actionsEl.innerHTML = `
      <a href="/login.html" class="btn btn-ghost btn-sm">Iniciar sesión</a>
      <a href="/register.html" class="btn btn-coral btn-sm">Registrarse</a>
    `;
  }
}

renderNavbarActions();