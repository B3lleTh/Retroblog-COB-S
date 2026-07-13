const emptyEl = document.getElementById('preview-empty');
const contentEl = document.getElementById('post-content');

const coverEl = document.getElementById('post-cover');
const coverWrapEl = document.querySelector('.post-article__cover-wrap');
const tagsEl = document.getElementById('post-tags');
const titleEl = document.getElementById('post-title');
const descriptionEl = document.getElementById('post-description');
const dateEl = document.getElementById('post-date');
const bodyEl = document.getElementById('post-body');

function showEmpty() {
  contentEl.hidden = true;
  emptyEl.hidden = false;
}

function showContent() {
  emptyEl.hidden = true;
  contentEl.hidden = false;
}

function renderPreview(post) {
  if (post.cover_url) {
    coverEl.src = post.cover_url;
    coverEl.alt = post.title;
    coverWrapEl.hidden = false;
  } else {
    coverWrapEl.hidden = true;
  }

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

  bodyEl.innerHTML = post.content_html || '';

  showContent();
}

function loadPreview() {
  const raw = sessionStorage.getItem('cobs_preview');
  if (!raw) {
    showEmpty();
    return;
  }

  try {
    const post = JSON.parse(raw);
    renderPreview(post);
  } catch (err) {
    console.error('Error al leer datos de preview:', err);
    showEmpty();
  }
}

loadPreview();

// ---------- Borrar preview ----------
document.getElementById('btn-discard').addEventListener('click', () => {
  sessionStorage.removeItem('cobs_preview');
  window.location.href = '/editor.html';
});