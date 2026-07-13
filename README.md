# 🌐 Retroblog COB-S (Ecosistema de Microservicios)

[![Architecture](https://img.shields.io/badge/Architecture-Microservices%20%2F%20API%20Gateway-indigo)](#)
[![Backend Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Prisma%20%7C%20Express-cyan)](#)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20Supabase-blue)](#)
[![Frontend](https://img.shields.io/badge/Frontend-Gulp%20%7C%20Dart%20Sass%20%7C%20CKEditor%205-orange)](#)

Ecosistema modular y escalable para **COB-S**. La plataforma está dividida en microservicios independientes e interconectados a través de una puerta de enlace (*API Gateway*), aislando la lógica de autenticación, el contenido editorial, y sirviendo una interfaz interactiva de alto rendimiento.

---

## 📂 Estructura del Ecosistema

```text
Retroblog-COB-S/
├── auth-service/         # Microservicio de Autenticación y Criptografía
│   ├── prisma/           # Modelado y migraciones de PostgreSQL con Prisma ORM
│   │   ├── migrations/   # Historial de migraciones del sistema
│   │   └── schema.prisma # Archivo de configuración y esquemas de entidades
│   ├── src/
│   │   ├── controllers/  # Controladores HTTP (Manejo de Login, Registro, Verificación)
│   │   ├── middleware/   # Validadores de esquemas y payloads entrantes
│   │   ├── routes/       # Endpoints expuestos por el servicio de Auth
│   │   ├── services/     # Lógica central del negocio (auth y envíos de correo)
│   │   ├── utils/        # Funciones auxiliares criptográficas (Firmas JWT)
│   │   └── index.js      # Punto de entrada del microservicio
│   ├── prisma.config.js  # Configuración de Prisma (Node v22+)
│   └── package.json
│
├── gateway/              # API Gateway (Punto de entrada único para el cliente)
│   ├── src/
│   │   ├── middleware/   # Interceptores globales (Verificación perimetral de JWT)
│   │   └── index.js      # Enrutador/Proxy hacia los microservicios internos
│   └── package.json
│
├── blog-service/         # Microservicio de contenido editorial (blogs, layouts, portadas)
│   ├── src/
│   │   ├── controllers/  # Controladores HTTP (blogs, layouts, subida de portadas)
│   │   ├── routes/       # Endpoints: /blog/blogs, /blog/layouts, /blog/public,
│   │   │                 #            /blog/uploads/cover
│   │   ├── models/       # Acceso a datos (blog.model.js, layout.model.js)
│   │   └── index.js      # Punto de entrada del microservicio (puerto 3002)
│   └── package.json      # Conexión a Supabase (PostgreSQL, Session Pooler)
│                         # y Supabase Storage (bucket "cobs-images")
│
├── frontend/             # Interfaz de Usuario (editor editorial, dashboard, vistas públicas)
│   ├── index.html         # Página principal / Landing de acceso
│   ├── login.html         # Vista de autenticación
│   ├── verify.html        # Interfaz para verificación de doble factor / enlaces
│   ├── dashboard.html     # Panel del usuario autenticado
│   ├── editor.html        # Editor WYSIWYG (CKEditor 5) con portada, tags y publicación
│   ├── auth.js            # Manejador de estado de sesión y llamadas al Gateway
│   │
│   ├── views/              # Páginas de contenido editorial
│   │   ├── post.html        # Vista pública de un post publicado
│   │   ├── preview.html      # Vista previa (sin publicar) desde el editor
│   │   └── blog-layout.html  # Placeholder — vista de blog, aún sin implementar
│   │
│   ├── js/
│   │   ├── editor.js         # Lógica del editor: CKEditor, portada, tags, publicar, preview
│   │   └── pages/
│   │       ├── post.js       # Lógica de la vista pública de post
│   │       └── preview.js    # Lógica de la vista previa (lee sessionStorage)
│   │
│   ├── scss/              # Fuente Sass (compilado a un único /css/style.css)
│   ├── css/                # CSS compilado (Gulp + Dart Sass + gulp-clean-css)
│   ├── fonts/              # Instrument Sans, Instrument Serif, Geist
│   ├── icons/              # Iconografía del sistema de diseño
│   ├── images/             # Assets estáticos (logo, etc.)
│   ├── gulpfile.js         # Pipeline de build (SCSS → CSS)
│   └── package.json
│
└── .gitignore             # Exclusión global de dependencias locales y entornos (.env)
```

---

## 🧱 Arquitectura

- **`auth-service`** — autenticación propia (JWT, Prisma), base de datos local PostgreSQL.
- **`gateway`** — único punto de entrada del cliente; valida el token y hace proxy hacia los microservicios internos (puerto 3000).
- **`blog-service`** — contenido editorial: blogs, layouts (HTML del editor), subida de portadas; conectado a Supabase vía Session Pooler (puerto 3002).
- **`frontend`** — estático, sin framework de build pesado: HTML + SCSS (Gulp/Dart Sass) + JS vanilla, editor WYSIWYG con CKEditor 5.

## 🎨 Sistema de diseño

Modo oscuro fijo, tipografía editorial (Instrument Sans / Instrument Serif / Geist), paleta con acento coral (`#FF4D30`). Ver `frontend/scss/_theme-variables.scss` para las variables CSS del sistema.

## ✍️ Flujo editorial

1. El autor escribe en `editor.html` (CKEditor 5, con soporte de columnas Bootstrap vía plugin custom).
2. **Vista previa**: botón "Vista previa" guarda el estado actual del editor en `sessionStorage` y navega a `views/preview.html` — sin persistir nada en la base de datos.
3. **Publicar**: sube portada (si aplica), crea el blog, guarda el layout y marca el post como publicado; redirige a `views/post.html?slug=...`.