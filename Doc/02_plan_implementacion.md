# Plan de Implementación
## NEXUS — Sistema de Asignación de Salones
### Universidad Sergio Arboleda · Sede RNL

---

## Resumen de Fases

| # | Fase | Duración |
|---|------|----------|
| 0 | Configuración del entorno | 1–2 días |
| 1 | Backend: BD y Autenticación | 3–4 días |
| 2 | Backend: API de recursos | 2–3 días |
| 3 | Frontend: Landing + Auth (diseño premium) | 3–4 días |
| 4 | Frontend: Navegación jerárquica | 2–3 días |
| 5 | Frontend: Grilla de horarios | 3–4 días |
| 6 | Frontend: Vistas por rol | 2–3 días |
| 7 | Integración y pruebas | 2–3 días |
| 8 | Despliegue | 1–2 días |

**Total estimado: 19–28 días**

---

## FASE 0 — Configuración del Entorno

### 0.1 Crear estructura del repositorio

```bash
mkdir nexus-salones && cd nexus-salones
git init
mkdir backend frontend
```

### 0.2 Configurar Backend (Node + Express + TypeScript)

```bash
cd backend
npm init -y
npm install express @prisma/client bcryptjs jsonwebtoken zod cors dotenv
npm install -D typescript @types/express @types/node @types/bcryptjs \
  @types/jsonwebtoken ts-node nodemon prisma
npx tsc --init
npx prisma init
```

**`backend/.env`**
```env
DATABASE_URL="postgresql://user:password@host:5432/nexusdb"
JWT_SECRET="nexus_super_secret_256_bits_aqui"
PORT=3001
FRONTEND_URL="http://localhost:5173"
```

### 0.3 Configurar Frontend (React + Vite + TypeScript + Tailwind)

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm install axios react-router-dom zustand framer-motion lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:3001/api/v1
```

### 0.4 Configurar Tailwind con el design system NEXUS

En `tailwind.config.js` extender los colores con los tokens del diseño:
```javascript
theme: {
  extend: {
    colors: {
      'nexus-bg': '#0a0a0a',
      'nexus-surface': '#111111',
      'nexus-elevated': '#1a1a1a',
      'nexus-border': '#2a2a2a',
      'nexus-cyan': '#00d4ff',
      'nexus-blue': '#0066ff',
    },
    fontFamily: {
      display: ['"Playfair Display"', 'serif'],
      body: ['"DM Sans"', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'monospace'],
    }
  }
}
```

En `src/index.css` agregar Google Fonts y variables CSS globales:
```css
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono&display=swap');

:root {
  --bg-base: #0a0a0a;
  --bg-surface: #111111;
  --bg-elevated: #1a1a1a;
  --border: #2a2a2a;
  --accent-cyan: #00d4ff;
  --accent-blue: #0066ff;
  --text-primary: #ffffff;
  --text-secondary: #888888;
  --success: #22c55e;
  --danger: #ef4444;
}

body {
  background-color: var(--bg-base);
  color: var(--text-primary);
  font-family: 'DM Sans', sans-serif;
}
```

---

## FASE 1 — Backend: Base de Datos y Autenticación

### 1.1 Definir esquema Prisma

Crear `backend/prisma/schema.prisma` con los modelos: `User`, `School`, `Block`, `Room`, `Schedule`. Ver el esquema completo en el Plan de Arquitectura (sección 5).

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 1.2 Seed de datos iniciales

Crear `backend/prisma/seed.ts`:

**Datos del seed:**
- 1 usuario SuperGod: `admin@usa.edu.co` / `Admin123!`
- 5 escuelas con colores hex distintivos:
  - Ingeniería → `#00d4ff` (cian)
  - Psicología → `#a855f7` (púrpura)
  - Derecho → `#f59e0b` (ámbar)
  - Medicina → `#22c55e` (verde)
  - Administración → `#f97316` (naranja)
- Por cada escuela: Bloque A, Bloque B, Bloque C
- Por cada bloque: salones 101, 102, 103, 104, 105

```bash
npx prisma db seed
```

### 1.3 Middleware de autenticación y roles

**`backend/src/middleware/auth.ts`**
- Extraer JWT del header `Authorization: Bearer <token>`
- Verificar con `jwt.verify`
- Adjuntar payload a `req.user`
- Si inválido: `401 { error: "No autorizado" }`

**`backend/src/middleware/roles.ts`**
- Función `requireRole(...roles: Role[])` → middleware
- Si `req.user.role` no está en roles: `403 { error: "Sin permisos" }`

### 1.4 Controlador de autenticación

**`POST /api/v1/auth/register`**
1. Validar body con Zod (email, password ≥ 8 chars, role: SCHOOL|TEACHER)
2. Verificar email único (409 si ya existe)
3. Hash password con bcrypt (salt: 12)
4. Crear usuario en DB
5. Retornar JWT + datos del usuario (sin hash)

**`POST /api/v1/auth/login`**
1. Buscar usuario por email
2. Comparar password con bcrypt
3. Si válido: JWT con `{ id, email, role, schoolId }`, exp: 8h
4. Retornar JWT + `{ id, name, email, role, schoolId }`

---

## FASE 2 — Backend: API de Recursos

### 2.1 Controladores CRUD

Para cada entidad (escuelas, bloques, salones):
- `GET /` → público, incluir relaciones relevantes
- `POST /` → solo SuperGod, validar con Zod
- `PUT /:id` → solo SuperGod
- `DELETE /:id` → solo SuperGod, verificar dependencias antes de eliminar

### 2.2 API de Horarios con Anti-solapamiento

**`POST /api/v1/schedules`** — Lógica crítica:
```
1. Validar body: roomId, day, startHour (6-21), teacherId, subject
2. Calcular endHour = startHour + 1
3. Si rol SCHOOL: forzar schoolId = req.user.schoolId (no lo puede cambiar)
4. Buscar en DB: { roomId, day, startHour } existente
5. Si existe: 409 { error: "Ese horario ya está reservado" }
6. Crear Schedule y retornar con todas las relaciones
```

**`GET /api/v1/schedules/room/:roomId`**
- Retornar todos los schedules del salón
- Include: `school { name, color }`, `teacher { name }`
- Ordenar por `day`, `startHour`

### 2.3 Buscador de Docentes

**`GET /api/v1/search/teachers?name=`**
- Buscar `User` con `role: TEACHER` y `name contains query` (case-insensitive)
- Include schedules con: room → block, school, day, startHour, subject
- Retornar array de docentes con sus clases completas

---

## FASE 3 — Frontend: Landing Page y Autenticación

### 3.1 Landing Page — Estilo NEXUS

La Landing es la primera impresión del sistema. Debe replicar la estética de la referencia:

**Estructura visual:**
```
┌─────────────────────────────────────────────┐
│  NAVBAR: [engranaje] NEXUS        [Ingresar]│
├─────────────────────────────────────────────┤
│                                             │
│       ● Semestre 2026-1 · En curso          │  ← Badge pill verde
│                                             │
│              N E X U S                      │  ← Playfair Display 9xl
│                                             │
│    PLATAFORMA ACADÉMICA · SERGIO ARBOLEDA   │  ← DM Sans tracked
│                                             │
│    [Comenzar ahora →]  [Ver escuelas >]     │  ← CTA buttons
│                                             │
└─────────────────────────────────────────────┘
```

**Detalles de implementación:**
- Fondo: `#0a0a0a` con ruido de textura sutil (SVG filter o CSS)
- Título NEXUS: `font-family: Playfair Display`, `font-size: clamp(5rem, 15vw, 12rem)`, animación fade-in + slide-up con Framer Motion
- Badge pill: fondo `rgba(34, 197, 94, 0.15)`, borde `rgba(34, 197, 94, 0.3)`, dot verde animado (pulse)
- Botón "Comenzar ahora": gradiente `#00d4ff → #0066ff`, sombra `0 0 30px rgba(0, 212, 255, 0.3)` en hover
- Botón "Ver escuelas": fondo transparente, borde `--border`, fondo `--bg-elevated` en hover
- Animación stagger: badge → título → subtítulo → botones (delay incremental)

### 3.2 Login Page

**Layout:** Pantalla completa dividida en 2 columnas en desktop (50/50):
- Izquierda: decorativo con el nombre NEXUS grande y el tagline
- Derecha: card de formulario centrado

**Card de login:**
- Fondo `--bg-surface`, borde `--border`, border-radius 16px, padding 40px
- Título "Bienvenido de nuevo" en Playfair Display
- Inputs dark con label flotante o label arriba
- Botón de submit con gradiente cian
- Link "¿No tienes cuenta? Regístrate"
- Mensaje de error con ícono y color `--danger`

### 3.3 Register Page

- Misma estructura visual que login
- Campos: Nombre completo, Email, Contraseña, Confirmar contraseña
- Select de Rol (SCHOOL o TEACHER)
- Si rol = SCHOOL: mostrar select de "Tu escuela" (GET /api/v1/schools)
- Validación en tiempo real en el cliente (Zod)

### 3.4 Store de Zustand

```typescript
// src/store/useAppStore.ts
interface AppStore {
  // Auth
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  // Navegación
  selectedSchool: School | null
  selectedBlock: Block | null
  selectedRoom: Room | null
  setSelectedSchool: (s: School | null) => void
  setSelectedBlock: (b: Block | null) => void
  setSelectedRoom: (r: Room | null) => void
}
```

---

## FASE 4 — Frontend: Navegación Jerárquica

### 4.1 Dashboard Principal

- Card grande de la sede: "Universidad Sergio Arboleda RNL"
- Ícono de universidad, fondo con gradiente sutil cian
- Al hacer click: navegar a `/dashboard/sede` y mostrar escuelas

### 4.2 Grid de Escuelas

- Grid de 2–3 columnas responsive
- Cada card muestra: nombre de la escuela, descripción corta, color identificador (borde izquierdo con el color de la escuela)
- Animación stagger (aparecen de a una con delay)
- Hover: borde glow del color de la escuela

### 4.3 Grid de Bloques

- Cards más compactas: "Bloque A", "Bloque B", etc.
- Número de salones disponibles como badge
- Ícono de edificio

### 4.4 Grid de Salones

- Cards cuadradas con el número en JetBrains Mono grande
- Badge de disponibilidad: "X ocupados / Y libres"
- Al hover: mostrar preview rápido del estado general

### 4.5 Breadcrumb

```
Sede RNL  >  Escuela de Ingeniería  >  Bloque A  >  Salón 101
```
- Cada segmento clickeable para navegar hacia atrás
- Animación slide-in cuando cambia

---

## FASE 5 — Frontend: Grilla de Horarios

### 5.1 ScheduleGrid

**Estructura de la tabla:**

| | Lunes | Martes | Miércoles | Jueves | Viernes |
|---|---|---|---|---|---|
| 6–7 AM | | | | | |
| 7–8 AM | | | | | |
| ... | | | | | |
| 9–10 PM | | | | | |

- 16 filas (6AM a 10PM)
- Sticky header con los días
- Sticky primera columna con las horas
- Fondo `--bg-surface`

### 5.2 TimeSlot — Estados Visuales

**Libre (puede reservar):**
- Fondo: `rgba(34, 197, 94, 0.08)` (verde muy sutil)
- Borde: `rgba(34, 197, 94, 0.2)`
- Texto: "+ Reservar" en gris claro
- Hover: fondo verde más visible, cursor pointer
- Solo visible el botón si el usuario tiene rol SCHOOL o SUPERGOD

**Ocupado:**
- Fondo: color de la escuela con opacidad 15%
- Borde izquierdo: 3px sólido con el color de la escuela
- Muestra: nombre de la escuela, nombre del docente, materia
- Badge pill con el nombre de la escuela
- Botón "Liberar" solo visible para SuperGod o School-propietaria

**Sin permiso (Teacher viendo libre):**
- Fondo: `--bg-elevated`
- Sin botón de reserva
- Cursor: default

### 5.3 BookingModal

- Modal dark con backdrop-blur
- Header: "Reservar — [Día] [Hora]"
- Formulario:
  - Input: Materia/Asignatura
  - Select: Docente (GET `/api/v1/users?role=TEACHER`)
  - Info (solo lectura): Salón, Bloque, Día, Horario
- Botones: "Cancelar" (ghost) y "Confirmar reserva" (gradiente cian)
- Estado de carga en el botón de submit
- Animación de entrada del modal (scale + fade)

---

## FASE 6 — Frontend: Vistas por Rol

### 6.1 Panel Admin — SuperGod (`/admin`)

- Tabs horizontales: Escuelas | Bloques | Salones | Usuarios
- Cada tab: tabla dark con columnas, botón "Nuevo" en la esquina superior derecha
- Filas con botones Editar (ícono lápiz) y Eliminar (ícono papelera con confirmar)
- Modal de crear/editar: formulario dark

### 6.2 Mis Clases — Teacher (`/mis-clases`)

- Header: "Hola, [Nombre]" con badge de rol "DOCENTE"
- Tabla de clases con columnas: Materia, Salón, Bloque, Escuela, Día, Horario
- Ordenadas por día (L→V) y luego hora
- Chips de color por escuela
- Mensaje vacío animado si no tiene clases

### 6.3 Buscador (`/buscar`)

- Input grande centrado en la parte superior con ícono de lupa
- Placeholder: "Buscar docente por nombre..."
- Debounce de 300ms
- Resultados: lista de docentes → al expandir muestra tabla de sus clases
- Animación de apertura del panel de resultados
- Estado vacío: ilustración/ícono con "No se encontraron resultados"

---

## FASE 7 — Integración y Pruebas

### 7.1 Checklist de Pruebas Funcionales
- [ ] Flujo completo: Landing → Login → Dashboard → Sede → Escuela → Bloque → Salón → Horario
- [ ] Registro con cada rol (SCHOOL y TEACHER)
- [ ] SuperGod puede hacer CRUD de todas las entidades
- [ ] School reserva un horario libre
- [ ] School no puede reservar para otra escuela
- [ ] Intento de doble reserva → error 409
- [ ] Teacher solo ve sus clases, sin botones de acción
- [ ] Buscador devuelve clases del docente correcto
- [ ] Token expirado → redirige a login

### 7.2 Pruebas de Diseño
- [ ] Dark theme consistente en todas las pantallas
- [ ] Fuentes Playfair Display y DM Sans cargan correctamente
- [ ] Animaciones de entrada funcionan en todas las páginas
- [ ] Responsive: mobile, tablet y desktop
- [ ] Hover effects en cards y botones
- [ ] Colores de escuelas se muestran correctamente en la grilla

---

## FASE 8 — Despliegue

### 8.1 Base de Datos (Supabase)
1. Crear proyecto en `supabase.com`
2. Copiar `DATABASE_URL` de Connection Pooling
3. `npx prisma migrate deploy`
4. `npx prisma db seed`

### 8.2 Backend (Railway)
1. Crear proyecto en `railway.app`
2. Conectar repo GitHub (carpeta `/backend`)
3. Variables de entorno: `DATABASE_URL`, `JWT_SECRET`, `PORT=3001`, `FRONTEND_URL=https://[tu-proyecto].vercel.app`
4. Build command: `npm run build`
5. Start command: `node dist/index.js`

### 8.3 Frontend (Vercel)
1. Crear proyecto en `vercel.com`
2. Conectar repo (carpeta `/frontend`)
3. Variable: `VITE_API_URL=https://[tu-backend].railway.app/api/v1`
4. Actualizar CORS en backend con la URL de Vercel

### 8.4 Post-deploy
- Probar flujo completo en producción
- Verificar que Google Fonts cargue (puede necesitar `preconnect` en `index.html`)
