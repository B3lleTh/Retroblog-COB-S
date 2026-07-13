const {
  ClassicEditor,
  Essentials,
  Paragraph,
  Heading,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  BlockQuote,
  Link,
  List,
  ListProperties,
  Table,
  ButtonView,
  TableToolbar,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableProperties,
  Indent,
  IndentBlock,
  Autoformat,
  TextTransformation,
  ImageBlock,
  ImageInline,
  ImageInsertViaUrl,
  ImageStyle,
  ImageTextAlternative,
  ImageToolbar,
  PictureEditing,
  SourceEditing,
  GeneralHtmlSupport,
} = window.ckeditor5;

const icon2col = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M600-120q-33 0-56.5-23.5T520-200v-560q0-33 23.5-56.5T600-840h160q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H600Zm0-640v560h160v-560H600ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h160q33 0 56.5 23.5T440-760v560q0 33-23.5 56.5T360-120H200Zm0-640v560h160v-560H200Zm560 0H600h160Zm-400 0H200h160Z"/></svg>`;

const icon3col = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M121-280v-400q0-33 23.5-56.5T201-760h559q33 0 56.5 23.5T840-680v400q0 33-23.5 56.5T760-200H201q-33 0-56.5-23.5T121-280Zm79 0h133v-400H200v400Zm213 0h133v-400H413v400Zm213 0h133v-400H626v400Z"/></svg>`;

let editor;

class InsertColumns extends window.ckeditor5.Plugin {
  init() {
    const editor = this.editor;

    editor.ui.componentFactory.add('insertColumns', locale => {
      const button = new window.ckeditor5.ButtonView(locale);
      button.set({ label: 'Dos columnas', icon: icon2col, tooltip: true });
      button.on('execute', () => {
        editor.model.change(() => {
          const html = `<div class="row"><div class="col-6"><p>Columna 1</p></div><div class="col-6"><p>Columna 2</p></div></div>`;
          const viewFragment = editor.data.processor.toView(html);
          const modelFragment = editor.data.toModel(viewFragment);
          editor.model.insertContent(modelFragment);
        });
      });
      return button;
    });

    editor.ui.componentFactory.add('insertColumns3', locale => {
      const button = new window.ckeditor5.ButtonView(locale);
      button.set({ label: 'Tres columnas', icon: icon3col, tooltip: true });
      button.on('execute', () => {
        editor.model.change(() => {
          const html = `<div class="row"><div class="col-4"><p>Columna 1</p></div><div class="col-4"><p>Columna 2</p></div><div class="col-4"><p>Columna 3</p></div></div>`;
          const viewFragment = editor.data.processor.toView(html);
          const modelFragment = editor.data.toModel(viewFragment);
          editor.model.insertContent(modelFragment);
        });
      });
      return button;
    });
  }
}

ClassicEditor.create(document.querySelector('#quill-editor'), {
  plugins: [
    Essentials, Paragraph, Heading,
    Bold, Italic, Underline, Strikethrough,
    BlockQuote, Link,
    List, ListProperties,
    Table, TableToolbar, TableCaption,
    TableCellProperties, TableColumnResize, TableProperties,
    Indent, IndentBlock,
    Autoformat, TextTransformation,
    ImageBlock, ImageInline, ImageInsertViaUrl,
    ImageStyle, ImageTextAlternative, ImageToolbar,
    PictureEditing,
    SourceEditing,
    GeneralHtmlSupport,
    InsertColumns
  ],
  toolbar: {
    items: [
      'undo', 'redo', '|',
      'heading', '|',
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'link', 'insertImage', 'insertTable', 'blockQuote', '|',
      'bulletedList', 'numberedList', 'outdent', 'indent', '|',
      'sourceEditing', '|', 'insertColumns', 'insertColumns3'
    ]
  },
  language: 'es',
  licenseKey: 'GPL',
  placeholder: 'Escribe el contenido de tu publicación aquí...',
  htmlSupport: {
    allow: [{ name: 'div', classes: true, attributes: true }]
  },
  image: {
    toolbar: ['imageStyle:inline', 'imageStyle:block', '|', 'imageTextAlternative']
  },
  table: {
    contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableProperties', 'tableCellProperties']
  }
}).then(instance => {
  editor = instance;

  editor.model.document.on('change:data', () => {
    const text = editor.getData().replace(/<[^>]*>/g, '').trim();
    document.getElementById('char-count').textContent = text.length + ' caracteres';
  });

  // Si venimos de "Volver al editor" desde preview, restaurar título,
  // contenido, tags y portada guardados en sessionStorage.
  restorePreviewIfExists();
});

// ---------- Estado compartido de portada ----------
// coverFile: File real cuando la portada viene de tu equipo (para subir con FormData)
// coverImageUrl: URL directa cuando la portada viene de Unsplash (no hay que subir nada)
// Solo uno de los dos debe estar activo a la vez.
let coverFile = null;
let coverImageUrl = null;

// ---------- Publicar ----------
document.getElementById('btn-publish').addEventListener('click', async () => {
  const tituloInput = document.getElementById('titulo');
  const titulo = tituloInput.value.trim();

  if (!titulo) {
    tituloInput.focus();
    tituloInput.classList.add('input-error');
    setTimeout(() => tituloInput.classList.remove('input-error'), 1500);
    return;
  }

  const contenidoHtml = editor.getData();

  try {
    // 1. Resolver la URL de portada (subir si es local, o usar la de Unsplash directo)
    let finalCoverUrl = null;

    if (coverFile) {
      const formData = new FormData();
      formData.append('cover', coverFile);

      await Auth.refreshIfNeeded(); // asegura que el token esté vigente antes de subir
      const session = Auth.getSession();

      const uploadRes = await fetch('http://localhost:3000/blog/uploads/cover', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.accessToken}`
        },
        body: formData
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        console.error('Error al subir portada:', err);
        return;
      }

      const uploadData = await uploadRes.json();
      finalCoverUrl = uploadData.url;
    } else if (coverImageUrl) {
      finalCoverUrl = coverImageUrl;
    }

    // 2. Recolectar tags del DOM
    const tags = Array.from(document.querySelectorAll('#tag-list .tag-pill'))
      .map(pill => pill.firstChild.textContent.trim());

    // 3. Crear el blog con todo
    const blogRes = await Auth.fetchWithAuth('http://localhost:3000/blog/blogs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: titulo,
        description: '',
        cover_url: finalCoverUrl,
        tags
      })
    });

    if (!blogRes.ok) {
      const err = await blogRes.json();
      console.error('Error al crear blog:', err);
      return;
    }

    const blog = await blogRes.json();

    // 4. Guardar el contenido HTML en el layout
    const layoutRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/layouts/${blog.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_html: contenidoHtml })
    });

    if (!layoutRes.ok) {
      const err = await layoutRes.json();
      console.error('Error al guardar layout:', err);
      return;
    }

    // 5. Marcar el blog como publicado
    const publishRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/blogs/${blog.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'published' })
    });

    if (!publishRes.ok) {
      const err = await publishRes.json();
      console.error('Error al marcar como publicado:', err);
      return;
    }

    window.location.href = `/views/post?slug=${blog.slug}`;
  } catch (err) {
    console.error('Error inesperado:', err);
  }
});

// ---------- Vista previa ----------
document.getElementById('btn-preview').addEventListener('click', () => {
  const titulo = document.getElementById('titulo').value.trim();
  const contenidoHtml = editor.getData();

  // Portada: si es archivo local, usamos una URL temporal en memoria
  // (NO subimos nada al bucket solo por previsualizar); si es de Unsplash,
  // ya es una URL pública lista para usar tal cual.
  let previewCoverUrl = null;
  if (coverFile) {
    previewCoverUrl = URL.createObjectURL(coverFile);
  } else if (coverImageUrl) {
    previewCoverUrl = coverImageUrl;
  }

  // Tags: mismo patrón (frágil) que btn-publish
  const tags = Array.from(document.querySelectorAll('#tag-list .tag-pill'))
    .map(pill => pill.firstChild.textContent.trim());

  const previewData = {
    title: titulo || 'Sin título',
    content_html: contenidoHtml,
    cover_url: previewCoverUrl,
    tags,
    description: '', // el editor no tiene campo de descripción todavía
    created_at: new Date().toISOString()
  };

  sessionStorage.setItem('cobs_preview', JSON.stringify(previewData));
  window.location.href = '/views/preview';
});

// ---------- Portada: subida normal ----------
const MAX_COVER_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const coverDropzone = document.getElementById('cover-dropzone');
const coverFileInput = document.getElementById('cover-file-input');
const coverPreview = document.getElementById('cover-preview');
const coverIcon = document.getElementById('cover-icon');
const coverCopy = document.getElementById('cover-copy');
const coverRemoveBtn = document.getElementById('cover-remove-btn');
const coverError = document.getElementById('cover-error');

function showCoverError(msg) {
  coverError.textContent = msg;
  coverError.hidden = false;
}

function clearCoverError() {
  coverError.hidden = true;
  coverError.textContent = '';
}

function setCoverPreview(url) {
  coverPreview.src = url;
  coverPreview.hidden = false;
  coverIcon.hidden = true;
  coverCopy.hidden = true;
  coverRemoveBtn.hidden = false;
}

function resetCover() {
  coverFile = null;
  coverImageUrl = null;
  coverPreview.src = '';
  coverPreview.hidden = true;
  coverIcon.hidden = false;
  coverCopy.hidden = false;
  coverRemoveBtn.hidden = true;
  coverFileInput.value = '';
  clearCoverError();
}

function handleCoverFile(file) {
  clearCoverError();

  if (!ALLOWED_TYPES.includes(file.type)) {
    showCoverError('Formato no soportado. Usa JPG, PNG, WEBP o GIF.');
    return;
  }

  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_COVER_SIZE_MB) {
    showCoverError(`La imagen pesa demasiado (máx. ${MAX_COVER_SIZE_MB}MB).`);
    return;
  }

  coverImageUrl = null;
  coverFile = file;

  const reader = new FileReader();
  reader.onload = (e) => setCoverPreview(e.target.result);
  reader.readAsDataURL(file);
}

// abrir el file picker al hacer click en el dropzone (pero no si le dan al botón de quitar)
coverDropzone.addEventListener('click', (e) => {
  if (e.target.closest('#cover-remove-btn')) return;
  coverFileInput.click();
});

coverFileInput.addEventListener('change', () => {
  const file = coverFileInput.files[0];
  if (file) handleCoverFile(file);
});

coverRemoveBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  resetCover();
});

// drag & drop, ya que el dropzone lo sugiere visualmente
coverDropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  coverDropzone.classList.add('is-dragover');
});
coverDropzone.addEventListener('dragleave', () => {
  coverDropzone.classList.remove('is-dragover');
});
coverDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  coverDropzone.classList.remove('is-dragover');
  const file = e.dataTransfer.files[0];
  if (file) handleCoverFile(file);
});

document.getElementById('btn-upload').addEventListener('click', (e) => {
  e.stopPropagation();
  coverFileInput.click();
});

// ---------- Categorías/tags — solo UI, sin persistencia aún ----------
(function () {
  const tagList = document.getElementById('tag-list');
  const tagInput = document.getElementById('tag-input');
  const tagAddBtn = document.getElementById('tag-add-btn');

  function createTagPill(text) {
    const pill = document.createElement('span');
    pill.className = 'tag-pill';
    pill.innerHTML = `${text.toUpperCase()} <button type="button" class="tag-pill__remove" aria-label="Quitar categoría">✕</button>`;
    pill.querySelector('.tag-pill__remove').addEventListener('click', () => pill.remove());
    return pill;
  }

  function addTag() {
    const value = tagInput.value.trim();
    if (!value) return;
    tagList.appendChild(createTagPill(value));
    tagInput.value = '';
    tagInput.focus();
  }

  tagAddBtn.addEventListener('click', addTag);
  tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  });

  // Expuesto para restaurar tags al volver de preview
  window.restoreTagPill = (text) => tagList.appendChild(createTagPill(text));
})();

// ---------- Unsplash ----------
const UNSPLASH_ACCESS_KEY = 'yHdmtbxCwbf8sooqPYi_wwAYipv9IXQNUw1zQPU3Oik';
const UNSPLASH_API = 'https://api.unsplash.com';

let searchTimeout;

const unsplashModal = document.getElementById('unsplash-modal');
const unsplashBackdrop = document.getElementById('unsplash-modal-backdrop');
const unsplashClose = document.getElementById('unsplash-modal-close');
const unsplashSearchInput = document.getElementById('unsplash-search-input');
const unsplashResults = document.getElementById('unsplash-results');

function openUnsplashModal() {
  unsplashModal.hidden = false;
  unsplashSearchInput.value = '';
  unsplashSearchInput.focus();
  searchUnsplash('editorial');
}

function closeUnsplashModal() {
  unsplashModal.hidden = true;
}

async function searchUnsplash(query) {
  unsplashResults.innerHTML = '<p class="unsplash-modal__loading">Buscando...</p>';
  try {
    const res = await fetch(
      `${UNSPLASH_API}/search/photos?query=${encodeURIComponent(query)}&per_page=12`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` } }
    );
    if (!res.ok) throw new Error('Unsplash respondió ' + res.status);
    const data = await res.json();
    renderUnsplashResults(data.results);
  } catch (err) {
    console.error('Error al buscar en Unsplash:', err);
    unsplashResults.innerHTML = '<p class="unsplash-modal__error">No se pudo cargar resultados.</p>';
  }
}

function renderUnsplashResults(photos) {
  unsplashResults.innerHTML = '';
  if (!photos.length) {
    unsplashResults.innerHTML = '<p class="unsplash-modal__empty">Sin resultados.</p>';
    return;
  }
  photos.forEach(photo => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'unsplash-modal__item';
    item.innerHTML = `<img src="${photo.urls.thumb}" alt="${photo.alt_description || ''}" loading="lazy">`;
    item.addEventListener('click', () => selectUnsplashPhoto(photo));
    unsplashResults.appendChild(item);
  });
}

async function selectUnsplashPhoto(photo) {
  // Requisito de la API de Unsplash: avisar el "download" al usar la foto
  try {
    await fetch(`${photo.links.download_location}?client_id=${UNSPLASH_ACCESS_KEY}`);
  } catch (err) {
    console.warn('No se pudo registrar el download en Unsplash:', err);
  }

  // Esto ya no viene de tu equipo, así que limpia el archivo local
  coverFile = null;
  coverImageUrl = photo.urls.regular;
  setCoverPreview(coverImageUrl);

  closeUnsplashModal();
}

document.getElementById('btn-unsplash').addEventListener('click', openUnsplashModal);
unsplashClose.addEventListener('click', closeUnsplashModal);
unsplashBackdrop.addEventListener('click', closeUnsplashModal);

unsplashSearchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  const value = unsplashSearchInput.value.trim();
  searchTimeout = setTimeout(() => searchUnsplash(value || 'editorial'), 400);
});

// ---------- Restaurar estado al volver de preview ----------
function restorePreviewIfExists() {
  const raw = sessionStorage.getItem('cobs_preview');
  if (!raw) return;

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return;
  }

  document.getElementById('titulo').value = data.title === 'Sin título' ? '' : data.title;

  editor.setData(data.content_html || '');

  (data.tags || []).forEach(tag => window.restoreTagPill(tag));

  if (data.cover_url) {
    coverImageUrl = data.cover_url;
    coverFile = null;
    setCoverPreview(data.cover_url);
  }
}