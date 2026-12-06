# Groove33 Frontend

Tienda de vinilos Groove33 construida con Next.js 16, React 19, Tailwind 4 y
componentes neobrutalist.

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
configurado Google OAuth y Fintoc si se quieren probar esos flujos reales.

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
- `/mi-cuenta` muestra pedidos, wishlist, direcciones y preferencias.
- `/mi-cuenta/pedidos/[orderNumber]` muestra el seguimiento con historial y se
  actualiza cada 10 segundos.
- `/categorias` y `/catalogo` consumen catálogo real.
- `/admin` y `/vendedor` usan el dashboard neobrutalist con datos del backend.
- `/admin` → Blogs permite CRUD de blogs.

## Usuarios demo

| Rol | Email | Contraseña |
|---|---|---|
| Admin | admin@duoc.cl | Admin123 |
| Vendedor | vendedor1@duoc.cl | Vende123 |
| Cliente | cliente@gmail.com | Cliente1 |

## Verificación

```bash
pnpm lint
pnpm build
```
