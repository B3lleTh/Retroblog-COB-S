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

// ── Edit mode: detect blogId in the URL ──────────────────────────
const urlParams = new URLSearchParams(window.location.search);
const editingBlogId = urlParams.get('blogId'); // null if creating new
let currentBlogStatus = 'draft'; // updated if editing an existing blog

class InsertColumns extends window.ckeditor5.Plugin {
  init() {
    const editor = this.editor;

    editor.ui.componentFactory.add('insertColumns', locale => {
      const button = new window.ckeditor5.ButtonView(locale);
      button.set({ label: 'Two columns', icon: icon2col, tooltip: true });
      button.on('execute', () => {
        editor.model.change(() => {
          const html = `<div class="row"><div class="col-6"><p>Column 1</p></div><div class="col-6"><p>Column 2</p></div></div>`;
          const viewFragment = editor.data.processor.toView(html);
          const modelFragment = editor.data.toModel(viewFragment);
          editor.model.insertContent(modelFragment);
        });
      });
      return button;
    });

    editor.ui.componentFactory.add('insertColumns3', locale => {
      const button = new window.ckeditor5.ButtonView(locale);
      button.set({ label: 'Three columns', icon: icon3col, tooltip: true });
      button.on('execute', () => {
        editor.model.change(() => {
          const html = `<div class="row"><div class="col-4"><p>Column 1</p></div><div class="col-4"><p>Column 2</p></div><div class="col-4"><p>Column 3</p></div></div>`;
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
  language: 'en',
  licenseKey: 'GPL',
  placeholder: 'Write your post content here...',
  htmlSupport: {
    allow: [{ name: 'div', classes: true, attributes: true }]
  },
  image: {
    toolbar: ['imageStyle:inline', 'imageStyle:block', '|', 'imageTextAlternative']
  },
  table: {
    contentToolbar: ['tableColumn', 'tableRow', 'mergeTableCells', 'tableProperties', 'tableCellProperties']
  }
}).then(async instance => {
  editor = instance;

  editor.model.document.on('change:data', () => {
    const text = editor.getData().replace(/<[^>]*>/g, '').trim();
    document.getElementById('char-count').textContent = text.length + ' characters';
  });

  // Always show "Save changes" (works for both creating and editing)
  document.getElementById('btn-save-draft').hidden = false;

  if (editingBlogId) {
    await loadExistingBlog(editingBlogId);
  } else {
    // If not editing, restore data from a "back from preview" flow (original behavior)
    restorePreviewIfExists();
  }
});

// ── Load an existing blog (edit mode) ──────────────────────────
async function loadExistingBlog(blogId) {
  try {
    const blogsRes = await Auth.fetchWithAuth('http://localhost:3000/blog/blogs');
    if (!blogsRes.ok) throw new Error('Could not load blogs');
    const blogs = await blogsRes.json();
    const blog = blogs.find(b => String(b.id) === String(blogId));

    if (!blog) {
      showToast('Blog not found for editing.');
      return;
    }

    currentBlogStatus = blog.status;

    document.getElementById('titulo').value = blog.title || '';

    if (blog.cover_url) {
      coverImageUrl = blog.cover_url;
      coverFile = null;
      setCoverPreview(blog.cover_url);
    }

    (blog.tags || []).forEach(tag => window.restoreTagPill(tag));

    // Load layout content
    const layoutRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/layouts/${blogId}`);
    if (layoutRes.ok) {
      const layout = await layoutRes.json();
      editor.setData(layout.content_html || '');
    } else {
      showToast('Could not load the post content.');
    }

    // Update publish button label based on current status
    updatePublishButtonLabel();
  } catch (err) {
    console.error('Error loading blog for editing:', err);
    showToast('Error loading the blog for editing.');
  }
}

function updatePublishButtonLabel() {
  const publishBtn = document.getElementById('btn-publish');
  const label = publishBtn.querySelector('.label') || publishBtn;
  if (editingBlogId && currentBlogStatus === 'published') {
    // Already published — the "Publish" button now just re-saves published changes
    publishBtn.childNodes[0].textContent = 'Update publication ';
  }
}

// ---------- Shared cover state ----------
let coverFile = null;
let coverImageUrl = null;

// ── Shared function: uploads cover if applicable, returns the final URL ──
async function resolveCoverUrl() {
  if (coverFile) {
    const formData = new FormData();
    formData.append('cover', coverFile);

    await Auth.refreshIfNeeded();
    const session = Auth.getSession();

    const uploadRes = await fetch('http://localhost:3000/blog/uploads/cover', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${session.accessToken}` },
      body: formData
    });

    if (!uploadRes.ok) {
      const err = await uploadRes.json();
      throw new Error(err.error || 'Error uploading cover');
    }

    const uploadData = await uploadRes.json();
    return uploadData.url;
  } else if (coverImageUrl) {
    return coverImageUrl;
  }
  return null;
}

function collectTags() {
  return Array.from(document.querySelectorAll('#tag-list .tag-pill'))
    .map(pill => pill.firstChild.textContent.trim());
}

// ── Save changes (without changing status) ──────────────────────────
document.getElementById('btn-save-draft').addEventListener('click', async () => {
  const tituloInput = document.getElementById('titulo');
  const titulo = tituloInput.value.trim();

  if (!titulo) {
    tituloInput.focus();
    tituloInput.classList.add('input-error');
    setTimeout(() => tituloInput.classList.remove('input-error'), 1500);
    showToast('Please enter a title.');
    return;
  }

  const contenidoHtml = editor.getData();

  try {
    const finalCoverUrl = await resolveCoverUrl();
    const tags = collectTags();

    let blogId = editingBlogId;

    if (blogId) {
      // Update existing blog, without touching status
      const updateRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/blogs/${blogId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titulo, cover_url: finalCoverUrl, tags })
      });
      if (!updateRes.ok) {
        const err = await updateRes.json();
        showToast(err.error || 'Error saving changes.');
        return;
      }
    } else {
      // Create as draft (never mark as published)
      const blogRes = await Auth.fetchWithAuth('http://localhost:3000/blog/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titulo, description: '', cover_url: finalCoverUrl, tags })
      });
      if (!blogRes.ok) {
        const err = await blogRes.json();
        if (blogRes.status === 403) {
          showToast(err.error || 'You reached your blog limit.');
        } else {
          showToast(err.error || 'Error creating the blog.');
        }
        return;
      }
      const blog = await blogRes.json();
      blogId = blog.id;
      // Update the URL so future "Save" calls know this is an edit
      window.history.replaceState({}, '', `editor.html?blogId=${blogId}`);
    }

    // Save the layout (always, in both cases)
    const layoutRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/layouts/${blogId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_html: contenidoHtml })
    });

    if (!layoutRes.ok) {
      const err = await layoutRes.json();
      showToast(err.error || 'Error saving the layout.');
      return;
    }

    showToast('Changes saved successfully.', 'success');
  } catch (err) {
    console.error('Unexpected error while saving:', err);
    showToast('Unexpected error while saving.');
  }
});

// ---------- Publish (creates or updates + marks published) ----------
document.getElementById('btn-publish').addEventListener('click', async () => {
  const tituloInput = document.getElementById('titulo');
  const titulo = tituloInput.value.trim();

  if (!titulo) {
    tituloInput.focus();
    tituloInput.classList.add('input-error');
    setTimeout(() => tituloInput.classList.remove('input-error'), 1500);
    showToast('Please enter a title.');
    return;
  }

  const contenidoHtml = editor.getData();

  try {
    const finalCoverUrl = await resolveCoverUrl();
    const tags = collectTags();

    let blog;

    if (editingBlogId) {
      // Update existing blog and mark as published
      const updateRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/blogs/${editingBlogId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titulo, cover_url: finalCoverUrl, tags, status: 'published' })
      });
      if (!updateRes.ok) {
        const err = await updateRes.json();
        showToast(err.error || 'Error updating the blog.');
        return;
      }
      blog = await updateRes.json();
    } else {
      // Create new
      const blogRes = await Auth.fetchWithAuth('http://localhost:3000/blog/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: titulo, description: '', cover_url: finalCoverUrl, tags })
      });
      if (!blogRes.ok) {
        const err = await blogRes.json();
        if (blogRes.status === 403) {
          showToast(err.error || 'You reached your blog limit.');
        } else {
          showToast(err.error || 'Error creating the blog.');
        }
        return;
      }
      blog = await blogRes.json();
    }

    // Save the layout
    const layoutRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/layouts/${blog.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_html: contenidoHtml })
    });

    if (!layoutRes.ok) {
      const err = await layoutRes.json();
      showToast(err.error || 'Error saving the layout.');
      return;
    }

    // If we came from creation, mark as published now (if editing, already marked above)
    if (!editingBlogId) {
      const publishRes = await Auth.fetchWithAuth(`http://localhost:3000/blog/blogs/${blog.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'published' })
      });
      if (!publishRes.ok) {
        const err = await publishRes.json();
        showToast(err.error || 'Error marking as published.');
        return;
      }
    }

    window.location.href = `/views/post?slug=${blog.slug}`;
  } catch (err) {
    console.error('Unexpected error:', err);
    showToast('Unexpected error while publishing.');
  }
});

// ---------- Preview ----------
document.getElementById('btn-preview').addEventListener('click', () => {
  const titulo = document.getElementById('titulo').value.trim();
  const contenidoHtml = editor.getData();

  let previewCoverUrl = null;
  if (coverFile) {
    previewCoverUrl = URL.createObjectURL(coverFile);
  } else if (coverImageUrl) {
    previewCoverUrl = coverImageUrl;
  }

  const tags = collectTags();

  const previewData = {
    title: titulo || 'Untitled',
    content_html: contenidoHtml,
    cover_url: previewCoverUrl,
    tags,
    description: '',
    created_at: new Date().toISOString()
  };

  sessionStorage.setItem('cobs_preview', JSON.stringify(previewData));
  window.location.href = '/views/preview';
});

// ---------- Cover: normal upload ----------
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
    showCoverError('Unsupported format. Use JPG, PNG, WEBP or GIF.');
    return;
  }

  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_COVER_SIZE_MB) {
    showCoverError(`The image is too large (max. ${MAX_COVER_SIZE_MB}MB).`);
    return;
  }

  coverImageUrl = null;
  coverFile = file;

  const reader = new FileReader();
  reader.onload = (e) => setCoverPreview(e.target.result);
  reader.readAsDataURL(file);
}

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

// ---------- Tags/categories ----------
(function () {
  const tagList = document.getElementById('tag-list');
  const tagInput = document.getElementById('tag-input');
  const tagAddBtn = document.getElementById('tag-add-btn');

  function createTagPill(text) {
    const pill = document.createElement('span');
    pill.className = 'tag-pill';
    pill.innerHTML = `${text.toUpperCase()} <button type="button" class="tag-pill__remove" aria-label="Remove category">✕</button>`;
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
  unsplashResults.innerHTML = '<p class="unsplash-modal__loading">Searching...</p>';
  try {
    const res = await fetch(
      `${UNSPLASH_API}/search/photos?query=${encodeURIComponent(query)}&per_page=12`,
      { headers: { Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}` } }
    );
    if (!res.ok) throw new Error('Unsplash responded ' + res.status);
    const data = await res.json();
    renderUnsplashResults(data.results);
  } catch (err) {
    console.error('Error searching Unsplash:', err);
    unsplashResults.innerHTML = '<p class="unsplash-modal__error">Could not load results.</p>';
  }
}

function renderUnsplashResults(photos) {
  unsplashResults.innerHTML = '';
  if (!photos.length) {
    unsplashResults.innerHTML = '<p class="unsplash-modal__empty">No results.</p>';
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
  try {
    await fetch(`${photo.links.download_location}?client_id=${UNSPLASH_ACCESS_KEY}`);
  } catch (err) {
    console.warn('Could not register the download on Unsplash:', err);
  }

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

// ---------- Restore state when coming back from preview ----------
function restorePreviewIfExists() {
  const raw = sessionStorage.getItem('cobs_preview');
  if (!raw) return;

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return;
  }

  document.getElementById('titulo').value = data.title === 'Untitled' ? '' : data.title;

  editor.setData(data.content_html || '');

  (data.tags || []).forEach(tag => window.restoreTagPill(tag));

  if (data.cover_url) {
    coverImageUrl = data.cover_url;
    coverFile = null;
    setCoverPreview(data.cover_url);
  }
}