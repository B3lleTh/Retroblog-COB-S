# 🌐 Retroblog COB-S (Ecosistema de Microservicios)

[![Architecture](https://img.shields.io/badge/Architecture-Microservices%20%2F%20API%20Gateway-indigo)](#)
[![Backend Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Prisma%20%7C%20Express-cyan)](#)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-blue)](#)

Ecosistema modular y escalable para **COB-S**. La plataforma está dividida en microservicios independientes e interconectados a través de una puerta de enlace (*API Gateway*), aislando la lógica de autenticación y sirviendo una interfaz interactiva de alto rendimiento.

---

## 📂 Estructura del Ecosistema

```text


├── auth-service
│   ├── prisma
│   │   ├── migrations
│   │   │   ├── 20260629164146_init
│   │   │   │   └── migration.sql
│   │   │   └── migration_lock.toml
│   │   └── schema.prisma
│   ├── src
│   │   ├── controllers
│   │   │   └── auth.controller.js
│   │   ├── middleware
│   │   │   └── validate.js
│   │   ├── routes
│   │   │   └── auth.routes.js
│   │   ├── services
│   │   │   ├── auth.service.js
│   │   │   └── email.service.js
│   │   ├── utils
│   │   │   └── jwt.js
│   │   └── index.js
│   ├── package-lock.json
│   ├── package.json
│   └── prisma.config.js
├── blog-service
│   ├── server
│   │   ├── config
│   │   │   ├── db.js
│   │   │   ├── limits.js
│   │   │   └── supabase.js
│   │   ├── controllers
│   │   │   ├── blog.controller.js
│   │   │   ├── layout.controller.js
│   │   │   ├── public.controller.js
│   │   │   └── upload.controller.js
│   │   ├── middleware
│   │   │   ├── auth.js
│   │   │   ├── check-blog-limit.js
│   │   │   └── upload.js
│   │   ├── models
│   │   │   ├── blog.model.js
│   │   │   ├── layout.model.js
│   │   │   └── public.model.js
│   │   ├── routes
│   │   │   ├── blog.routes.js
│   │   │   ├── layout.routes.js
│   │   │   ├── public.routes.js
│   │   │   └── upload.routes.js
│   │   ├── services
│   │   │   ├── blog.service.js
│   │   │   ├── layout.service.js
│   │   │   └── public.service.js
│   │   ├── app.js
│   │   └── index.js
│   ├── package-lock.json
│   └── package.json
├── frontend
│   ├── css
│   │   └── style.css
│   ├── fonts
│   │   ├── InstrumentSans-Italic-VariableFont_wdth,wght.ttf
│   │   ├── InstrumentSans-VariableFont_wdth,wght.ttf
│   │   ├── InstrumentSerif-Italic.ttf
│   │   └── InstrumentSerif-Regular.ttf
│   ├── icons
│   │   ├── 2-columns.svg
│   │   ├── 3-column.svg
│   │   ├── arrow-cta.svg
│   │   ├── arrow-left.svg
│   │   ├── arrow-up-right.svg
│   │   ├── burguer.svg
│   │   ├── chevron-left.svg
│   │   ├── close.svg
│   │   ├── eye.svg
│   │   ├── moon.svg
│   │   └── sun.svg
│   ├── images
│   │   └── cobs-logo.png
│   ├── scripts
│   │   ├── pages
│   │   │   ├── post.js
│   │   │   └── preview.js
│   │   ├── blog-api.js
│   │   ├── dashboard.js
│   │   ├── dashboardEffects.js
│   │   ├── editor.js
│   │   ├── login.js
│   │   ├── toast.js
│   │   └── verify.js
│   ├── scss
│   │   ├── custom
│   │   │   ├── 00-mixin
│   │   │   │   ├── 00-mixin-fonts.scss
│   │   │   │   ├── 01-mixin-transform.scss
│   │   │   │   ├── 03-transition.scss
│   │   │   │   ├── 04-transition-delay.scss
│   │   │   │   ├── 05-filter.scss
│   │   │   │   ├── 06-box-shadow.scss
│   │   │   │   ├── 07-gradient.scss
│   │   │   │   ├── 08-mask-size.scss
│   │   │   │   ├── 09-mask-image.scss
│   │   │   │   ├── 10-mask-position.scss
│   │   │   │   ├── 11-mask-repeat.scss
│   │   │   │   ├── 12-border-radius.scss
│   │   │   │   ├── 13-transition-property.scss
│   │   │   │   ├── 14-headings.scss
│   │   │   │   └── 15-adyacent-rule.scss
│   │   │   ├── components
│   │   │   │   ├── buttons.scss
│   │   │   │   ├── editor.scss
│   │   │   │   ├── hero-landing.scss
│   │   │   │   └── rows.scss
│   │   │   ├── global
│   │   │   │   ├── fonts.scss
│   │   │   │   ├── general-rules.scss
│   │   │   │   ├── theme-variables.scss
│   │   │   │   └── variables.scss
│   │   │   ├── pages
│   │   │   │   ├── post.scss
│   │   │   │   └── preview.scss
│   │   │   └── regions
│   │   │       ├── footer.scss
│   │   │       ├── login.scss
│   │   │       ├── navbar-editor.scss
│   │   │       └── navbar.scss
│   │   ├── _custom.scss
│   │   ├── _variables.scss
│   │   └── style.scss
│   ├── styles
│   │   ├── dashboardDesign.css
│   │   ├── dashboardRoot.css
│   │   ├── loginDesign.css
│   │   ├── loginRoot.css
│   │   ├── toast.css
│   │   └── verify.css
│   ├── views
│   │   ├── post.html
│   │   └── preview.html
│   ├── auth.js
│   ├── dashboard.html
│   ├── editor.html
│   ├── gulpfile.js
│   ├── index.html
│   ├── login.html
│   ├── package-lock.json
│   ├── package.json
│   └── verify.html
├── gateway
│   ├── src
│   │   ├── middleware
│   │   │   └── verifyToken.js
│   │   └── index.js
│   ├── package-lock.json
│   └── package.json
├── .gitignore
└── README.md

### 3. Configurar el Gateway (`gateway`)
 
```bash
cd ../gateway
npm install
```
 
Crea un archivo `.env` en `gateway/` con las variables necesarias, por ejemplo:
 
```env
PORT=4000
AUTH_SERVICE_URL="http://localhost:4001"
JWT_SECRET="tu_clave_secreta"
```
 
> Nota: `JWT_SECRET` debe coincidir con el usado en `auth-service` para que la verificación perimetral de JWT funcione correctamente.
 
Levanta el gateway:
 
```bash
npm start
```
 
### 4. Configurar el Frontend
 
El frontend es estático (HTML/JS), no requiere instalación de dependencias. Puedes servirlo con cualquier servidor estático, por ejemplo:
 
```bash
cd ../frontend
npx serve .
```
 
Asegúrate de que `auth.js` apunte a la URL correcta del Gateway (por defecto `http://localhost:4000`).
 
### 5. Orden de arranque recomendado
 
1. PostgreSQL
2. `auth-service`
3. `gateway`
4. `frontend`
### 6. Verificación
 
- Accede a `index.html` desde el navegador.
- Prueba el registro/login desde `login.html`.
- Verifica que el `dashboard.html` cargue datos autenticados correctamente a través del Gateway.
