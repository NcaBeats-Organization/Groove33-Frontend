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
- `GET /api/v1/auth/session` responde `200` con `authenticated: false` cuando no
  hay sesión, así el primer render anónimo no genera 401 ni refresh innecesario.
- Login/registro con React Hook Form + Zod.
- Google OAuth redirige al backend (`/oauth2/authorization/google`); el frontend
  solo recibe la sesión y hace peticiones simples con `credentials: "include"`.
- Carrito persistido en el backend; requiere sesión.
- Modal neobrutalist de acceso requerido al intentar agregar sin sesión.
- Si el usuario inicia sesión, el disco pendiente se agrega automáticamente.
- Checkout crea el pedido en el backend y redirige a Fintoc.
- La redirección del navegador no confirma el pago: Fintoc avisa por webhook al
  backend y el frontend consulta el pedido por polling.
- `/pago/exitoso` consulta el pedido cada 2,5 s (máximo 12 intentos) hasta que
  el pago deja de estar `PENDING`; `/pago/fallido` muestra el reintento.
- El costo de envío se consulta al backend (`/api/v1/shipping/quote`), no se
  duplica en el frontend.
- `/mi-cuenta` muestra pedidos, direcciones y preferencias.
- `/mi-cuenta/pedidos/[orderNumber]` muestra el seguimiento con historial y se
  actualiza cada 10 segundos.
- `/catalogo` resuelve filtros, orden y paginación en el servidor. `/categorias`
  redirige a `/#categorias` y `/categorias/:slug` a `/catalogo?genero=:slug`.
- El catálogo, los blogs y las categorías usan cache con tags; las mutaciones de
  admin/vendedor invalidan esos tags para no esperar el TTL.
- `/blogs` se renderiza en servidor con `getBlogsCached`; ya no descarga los
  artículos desde el navegador.
- `AccountScreen` está dividido en shell, resumen, pedidos, datos personales y
  seguridad para separar responsabilidades.
- `/admin` y `/vendedor` usan el dashboard neobrutalist con datos del backend.
- Cada sección del dashboard (resumen, pedidos, productos, usuarios y blogs)
  carga solo sus datos y pagina contra el backend. Los detalles de pedido,
  producto, usuario y blog se cargan bajo demanda.
- En `/admin` y `/vendedor` se puede abrir el detalle de un pedido desde la
  tabla o desde pedidos recientes. El vendedor solo ve sus propios ítems y no
  recibe datos personales del cliente.
- `/admin` → Blogs permite CRUD de blogs.
- `/admin` y `/vendedor` permiten crear y eliminar productos; el vendedor edita
  los suyos. Las imágenes se suben a Cloudflare R2.

## Contratos API

El frontend genera sus tipos desde OpenAPI:

```bash
pnpm generate:api
```

El script usa `NEXT_PUBLIC_API_URL` o `.env.local`, consulta
`/v3/api-docs` y escribe `lib/api/schema.d.ts`. Los tipos de
`lib/api/types.ts` se derivan de ese schema; `lib/api/contracts.ts` verifica los
pocos tipos que siguen siendo manuales, como `PageResponse` y
`SessionResponse`. Un campo renombrado, eliminado o con nullability distinta en
el backend rompe el build en vez de aparecer como error en runtime.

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
(renderizado, mapeo de filtros y paginación server-side), invalidación de cache,
sesión anónima y refresh, paneles de cuenta, paginación del dashboard,
privacidad del detalle de pedidos para admin/vendedor, agregar al carrito, el
enlace de Google OAuth y la UI de error de rutas.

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
que redeployar. El build falla si la variable falta, no es una URL absoluta o
apunta a localhost en producción. El backend debe tener ese dominio de Vercel en
`APP_CORS_ALLOWED_ORIGINS`.

La guía completa de Neon + Render + Vercel está en el `DEPLOY.md` del repo del
backend.
