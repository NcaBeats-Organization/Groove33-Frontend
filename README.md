# Groove33 Frontend

Tienda de vinilos Groove33 construida con Next.js 16, React 19, Tailwind 4 y
componentes neobrutalist.

Requiere Node 22 o superior y pnpm.

## Desarrollo

```bash
pnpm install
pnpm dev
```

El frontend consume el backend Spring Boot en `http://localhost:8080`.

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

El backend debe estar levantado (Docker Compose o perfil local) y tener
configurados Google OAuth, Fintoc y R2 si se quieren probar esos flujos reales.

## Integración

- Sesión y roles desde el backend, con cookies HttpOnly.
- Login/registro con React Hook Form + Zod.
- Google OAuth redirige al backend (`/oauth2/authorization/google`); el frontend
  solo recibe la sesión y hace peticiones simples con `credentials: "include"`.
- Carrito persistido en el backend; requiere sesión.
- Modal neobrutalist de acceso requerido al intentar agregar sin sesión.
- Si el usuario inicia sesión, el disco pendiente se agrega automáticamente.
- Checkout crea el pedido en el backend y redirige a Fintoc.
- El costo de envío se consulta al backend (`/api/v1/shipping/quote`), no se
  duplica en el frontend.
- `/mi-cuenta` muestra pedidos, direcciones y preferencias.
- `/mi-cuenta/pedidos/[orderNumber]` muestra el seguimiento con historial y se
  actualiza cada 10 segundos.
- `/catalogo` consume el catálogo real. `/categorias` redirige a `/#categorias` y
  `/categorias/:slug` a `/catalogo?genero=:slug`.
- `/admin` y `/vendedor` usan el dashboard neobrutalist con datos del backend.
- En `/admin` y `/vendedor` se puede abrir el detalle de un pedido desde la
  tabla o desde pedidos recientes. El vendedor solo ve sus propios ítems y no
  recibe datos personales del cliente.
- `/admin` → Blogs permite CRUD de blogs.
- `/admin` y `/vendedor` permiten crear y eliminar productos; el vendedor edita
  los suyos. Las imágenes se suben a Cloudflare R2.

## Usuarios demo

| Rol | Email | Contraseña |
|---|---|---|
| Admin | admin@duoc.cl | Admin123 |
| Vendedor | vendedor1@duoc.cl | Vende123 |
| Vendedor | vendedor2@duoc.cl | Vende456 |
| Vendedor | vendedor3@duoc.cl | Vende789 |
| Cliente | cliente@gmail.com | Cliente1 |

## Verificación

```bash
pnpm test
pnpm lint
pnpm build
```

Los tests usan Vitest, React Testing Library y jsdom. Cubren catálogo
(renderizado, filtros, orden y error), privacidad del detalle de pedidos para
admin/vendedor, agregar al carrito y el enlace de Google OAuth.

## Despliegue

El frontend se despliega en Vercel:

- Framework: Next.js.
- Install: `pnpm install`.
- Build: `pnpm build`.
- Node: 22 o superior.

Variable de entorno:

```env
NEXT_PUBLIC_API_URL=https://<TU_BACKEND>.onrender.com
```

Sin barra final. Se inyecta en **build time**, así que después de cambiarla hay
que redeployar. El backend debe tener ese dominio de Vercel en
`APP_CORS_ALLOWED_ORIGINS`.

La guía completa de Neon + Render + Vercel está en el `DEPLOY.md` del repo del
backend.
