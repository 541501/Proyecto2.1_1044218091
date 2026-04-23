# Prompts de Ejecución
## NEXUS — Sistema de Asignación de Salones
### Universidad Sergio Arboleda · Sede RNL

> Pega estos prompts directamente en Claude, Cursor o cualquier asistente de IA.
> Están ordenados y son autocontenidos — incluyen el contexto necesario para cada módulo.

---

## CONTEXTO BASE
> Pega este bloque al inicio de cualquier prompt cuando necesites contexto completo.

```
Proyecto: NEXUS — Sistema de asignación de salones universitarios
Universidad Sergio Arboleda, Sede RNL

Stack:
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Zustand + React Router v6
- Backend: Node.js + Express + TypeScript + Prisma + PostgreSQL
- Auth: JWT + bcrypt

Design System (dark theme premium):
- Fondo: #0a0a0a (base), #111111 (cards), #1a1a1a (modales)
- Acento: #00d4ff (cian), gradiente #00d4ff → #0066ff (botón primario)
- Texto: #ffffff (primario), #888888 (secundario)
- Estado libre: verde #22c55e | Estado ocupado: rojo #ef4444
- Fuente display: "Playfair Display" (serif, títulos grandes)
- Fuente UI: "DM Sans" (sans-serif, interfaz)
- Fuente mono: "JetBrains Mono" (códigos de salón, horas)

Roles: SUPERGOD (admin total) | SCHOOL (reservar clases) | TEACHER (solo lectura)
```

---

## FASE 0 — CONFIGURACIÓN

### Prompt 0.1 — Setup completo del proyecto

```
Crea la configuración inicial para el proyecto NEXUS con esta estructura:

/backend:
- package.json con scripts: dev (nodemon + ts-node), build (tsc), start (node dist/index.js), seed (ts-node prisma/seed.ts)
- Dependencias: express, @prisma/client, bcryptjs, jsonwebtoken, zod, cors, dotenv
- DevDependencias: typescript, @types/express, @types/node, @types/bcryptjs, @types/jsonwebtoken, ts-node, nodemon, prisma
- tsconfig.json: target ES2020, outDir ./dist, rootDir ./src, strict true
- backend/.env.example con: DATABASE_URL, JWT_SECRET, PORT, FRONTEND_URL
- backend/src/index.ts: Express configurado con CORS (leer FRONTEND_URL del .env), JSON middleware, ruta GET /health que retorne { status: "ok", project: "NEXUS" }

/frontend:
- .env.example con: VITE_API_URL
- tailwind.config.js extendido con colores nexus-bg, nexus-surface, nexus-elevated, nexus-border, nexus-cyan, nexus-blue y familias de fuentes display (Playfair Display), body (DM Sans), mono (JetBrains Mono)
- src/index.css con: @import Google Fonts (Playfair Display 700,900 + DM Sans 400,500,600 + JetBrains Mono), variables CSS (--bg-base: #0a0a0a, --bg-surface: #111111, --bg-elevated: #1a1a1a, --border: #2a2a2a, --accent-cyan: #00d4ff, --accent-blue: #0066ff, --text-primary: #fff, --text-secondary: #888, --success: #22c55e, --danger: #ef4444), body con background-color y font-family

Muestra el contenido exacto de cada archivo.
```

---

## FASE 1 — BACKEND: BASE DE DATOS Y AUTH

### Prompt 1.1 — Esquema Prisma completo

```
Crea el archivo backend/prisma/schema.prisma para el proyecto NEXUS (sistema de asignación de salones universitarios).

Modelos requeridos:

enum Role: SUPERGOD, SCHOOL, TEACHER
enum Day: LUNES, MARTES, MIERCOLES, JUEVES, VIERNES

model User: id (autoincrement PK), name (String), email (String @unique), passwordHash (String), role (Role), schoolId (Int? — FK opcional a School), relaciones con School y Schedule, createdAt

model School: id, name (ej: "Escuela de Ingeniería"), description (String?), color (String? — hex para UI), relaciones con User[], Block[], Schedule[]

model Block: id, name (ej: "Bloque A"), relaciones con Room[]

model Room: id, number (String — "101", "102"), blockId (FK a Block), relaciones con Schedule[]

model Schedule: id, roomId (FK a Room), day (Day), startHour (Int, 6–21), endHour (Int, startHour+1), schoolId (FK a School), teacherId (FK a User), subject (String), createdAt
  - IMPORTANTE: agregar @@unique([roomId, day, startHour]) para prevenir solapamiento a nivel de base de datos

Provider: postgresql. Incluir todas las @relation con nombres explícitos para evitar conflictos de ambigüedad.
```

### Prompt 1.2 — Seed de datos completo

```
Crea backend/prisma/seed.ts para poblar la base de datos del proyecto NEXUS.

Datos a insertar:

1. Usuario SuperGod:
   { name: "Admin NEXUS", email: "admin@usa.edu.co", password: "Admin123!", role: SUPERGOD }
   Hashear con bcrypt (salt 12)

2. 5 Escuelas con colores hex:
   - "Escuela de Ingeniería" → color: "#00d4ff"
   - "Escuela de Psicología" → color: "#a855f7"
   - "Escuela de Derecho" → color: "#f59e0b"
   - "Escuela de Medicina" → color: "#22c55e"
   - "Escuela de Administración" → color: "#f97316"

3. Para cada escuela: Bloque A, Bloque B, Bloque C

4. Para cada bloque: salones 101, 102, 103, 104, 105

Al final imprimir resumen: "✅ X usuarios, X escuelas, X bloques, X salones creados"
Usar Prisma Client. Agregar "prisma": { "seed": "ts-node prisma/seed.ts" } en package.json.
```

### Prompt 1.3 — Middleware de auth y roles

```
Crea dos archivos de middleware TypeScript para Express en el proyecto NEXUS:

1. backend/src/middleware/auth.ts:
   - Extender la interfaz Request de Express para agregar user: { id: number, email: string, role: string, schoolId?: number }
   - Extraer JWT del header "Authorization: Bearer <token>"
   - Verificar con jwt.verify usando JWT_SECRET del .env
   - Adjuntar payload a req.user
   - Errores: TokenExpiredError → 401 "Sesión expirada", JsonWebTokenError → 401 "Token inválido", sin token → 401 "No autenticado"

2. backend/src/middleware/roles.ts:
   - Exportar función requireRole(...roles: string[]) que retorna un middleware RequestHandler
   - Si req.user.role no está en roles: 403 { error: "No tienes permisos para esta acción" }
   - Tipado completo con TypeScript
```

### Prompt 1.4 — Controlador y rutas de autenticación

```
Crea el controlador de autenticación para NEXUS:

backend/src/controllers/authController.ts:

register(req, res):
- Schema Zod: { name: z.string().min(2), email: z.string().email(), password: z.string().min(8), role: z.enum(['SCHOOL', 'TEACHER']), schoolId: z.number().optional() }
- Si role=SCHOOL y no hay schoolId: error 400
- Si email ya existe: 409 { error: "Este email ya está registrado" }
- Hash con bcrypt (salt 12)
- Crear usuario con Prisma
- Generar JWT con payload { id, email, role, schoolId }, exp: "8h"
- Retornar 201 { user: { id, name, email, role }, token }

login(req, res):
- Schema Zod: { email, password }
- Buscar usuario, si no existe: 401 { error: "Credenciales inválidas" }
- Comparar bcrypt, si no coincide: 401 { error: "Credenciales inválidas" }
- Generar JWT y retornar 200 { user: { id, name, email, role, schoolId }, token }

me(req, res):
- Buscar usuario por req.user.id (include school si tiene)
- Retornar datos sin passwordHash

backend/src/routes/auth.ts con POST /register, POST /login, GET /me (protegido)
```

---

## FASE 2 — BACKEND: API DE RECURSOS

### Prompt 2.1 — CRUD de escuelas, bloques y salones

```
Crea controladores y rutas RESTful para NEXUS (escuelas, bloques y salones). Usar TypeScript + Express + Prisma.

Para cada entidad implementar el patrón:

GET /api/v1/schools:
- Retornar todas las escuelas
- Incluir conteo de bloques

POST /api/v1/schools (solo SUPERGOD):
- Body: { name, description?, color? }
- Validar con Zod

PUT /api/v1/schools/:id (solo SUPERGOD):
- Body parcial, actualizar solo campos enviados

DELETE /api/v1/schools/:id (solo SUPERGOD):
- Verificar que no tenga horarios activos antes de eliminar
- Si tiene: 409 { error: "No se puede eliminar: tiene horarios asignados" }

Mismo patrón para blocks (filtro opcional ?schoolId=) y rooms (filtro ?blockId=).

Para GET /api/v1/blocks: incluir el nombre de la escuela
Para GET /api/v1/rooms: incluir número del bloque y nombre de la escuela
```

### Prompt 2.2 — API de horarios con anti-solapamiento

```
Crea backend/src/controllers/scheduleController.ts para NEXUS:

GET /api/v1/schedules/room/:roomId:
- Retornar todos los schedules del salón
- Include: school { id, name, color }, teacher { id, name }
- Ordenar por day ASC, startHour ASC
- Retornar también la info del salón (número, bloque)

POST /api/v1/schedules (roles: SUPERGOD y SCHOOL):
- Body Zod: { roomId: number, day: enum Day, startHour: number(6-21), teacherId: number, subject: string }
- Calcular endHour = startHour + 1 automáticamente
- Si rol es SCHOOL: ignorar cualquier schoolId del body, usar req.user.schoolId obligatoriamente
- ANTI-SOLAPAMIENTO: buscar Schedule existente con { roomId, day, startHour }. Si existe: 409 { error: "Este horario ya está reservado", occupiedBy: { school: name, teacher: name, subject } }
- Crear y retornar el schedule con todas las relaciones

DELETE /api/v1/schedules/:id (roles: SUPERGOD y SCHOOL):
- SUPERGOD puede eliminar cualquiera
- SCHOOL solo puede eliminar si schedule.schoolId === req.user.schoolId, si no: 403
- Si no existe: 404
```

### Prompt 2.3 — Buscador de docentes

```
Crea backend/src/controllers/searchController.ts para NEXUS:

GET /api/v1/search/teachers?name=:query (requiere JWT):
- Si query está vacío o tiene menos de 2 chars: retornar []
- Buscar User con role=TEACHER, name contiene query (case-insensitive: mode: 'insensitive')
- Para cada teacher: incluir sus schedules con { room: { number, block: { name } }, school: { name, color }, day, startHour, endHour, subject }
- Retornar array de docentes con estructura:
  { id, name, email, classes: [{ subject, room, block, school, schoolColor, day, startHour, endHour }] }

GET /api/v1/search/teachers/:id (requiere JWT):
- Retornar un docente con todas sus clases en el mismo formato
- Si no existe o no es TEACHER: 404
```

---

## FASE 3 — FRONTEND: LANDING Y AUTENTICACIÓN

### Prompt 3.1 — Store Zustand y cliente Axios

```
Crea la capa de datos del frontend NEXUS:

1. src/store/useAppStore.ts (Zustand con TypeScript):
   Interfaces: User { id, name, email, role, schoolId? }, School, Block, Room
   Estado:
   - user: User | null
   - token: string | null
   - selectedSchool, selectedBlock, selectedRoom: los tipos correspondientes | null
   
   Acciones:
   - setAuth(user, token): guarda en estado Y en localStorage
   - logout(): limpia estado y localStorage, no redirige (la redirección la maneja el componente)
   - setSelectedSchool/Block/Room: actualiza selección
   
   Inicialización: leer token y user de localStorage al montar

2. src/api/axios.ts:
   - baseURL: import.meta.env.VITE_API_URL
   - Interceptor request: agregar Authorization header leyendo el token DEL STORE en tiempo de ejecución (no en la creación del interceptor, para evitar closures con valor inicial null)
   - Interceptor response: si status 401, llamar logout() del store

3. src/api/services.ts con funciones tipadas:
   - authService: { register, login, me }
   - schoolService: { getAll, create, update, delete }
   - blockService: { getAll, getBySchool }
   - roomService: { getAll, getByBlock }
   - scheduleService: { getByRoom, create, delete }
   - searchService: { searchTeachers, getTeacherClasses }
```

### Prompt 3.2 — Componentes UI base (Button, Card, Modal, Input, Badge)

```
Crea la librería de componentes UI base para NEXUS con TypeScript + Tailwind. El design system usa: fondo #0a0a0a, cards #111111, acento #00d4ff→#0066ff, texto #fff/#888.

src/components/ui/Button.tsx:
- Props: variant ('primary' | 'ghost' | 'danger'), size ('sm' | 'md' | 'lg'), loading (boolean), disabled, onClick, children
- primary: background gradient #00d4ff→#0066ff, texto blanco bold, hover con box-shadow "0 0 25px rgba(0, 212, 255, 0.4)", transición suave
- ghost: fondo transparent, borde 1px #2a2a2a, hover fondo #1a1a1a
- danger: fondo rgba(239,68,68,0.15), borde #ef4444, texto #ef4444
- loading: spinner animado inline, deshabilitar click

src/components/ui/Card.tsx:
- Fondo #111111, borde 1px #2a2a2a, border-radius 12px
- Prop hoverable (boolean): en hover → borde #3a3a3a con glow sutil "0 0 15px rgba(0, 212, 255, 0.08)"
- Transición 200ms

src/components/ui/Input.tsx:
- Fondo #1a1a1a, borde 1px #2a2a2a, texto blanco, placeholder #555
- Focus: borde #00d4ff, box-shadow "0 0 0 3px rgba(0, 212, 255, 0.15)"
- Props: label, error (string), type, placeholder, value, onChange

src/components/ui/Modal.tsx:
- Overlay: fondo rgba(0,0,0,0.8) con backdrop-filter blur(8px)
- Panel: fondo #111111, borde #2a2a2a, border-radius 16px, padding 32px
- Animación: escala de 0.95 a 1 + fade in con Framer Motion
- Props: isOpen, onClose, title, children

src/components/ui/Badge.tsx:
- Variantes: 'success' (verde), 'danger' (rojo), 'school' (recibe color hex)
- Estilo pill pequeño con fondo semitransparente del color y dot del color
```

### Prompt 3.3 — Landing Page estilo NEXUS

```
Crea src/pages/LandingPage.tsx para el proyecto NEXUS. Debe replicar el estilo de la referencia visual:

Diseño:
- Fondo: #0a0a0a con textura de ruido sutil (usar SVG filter feNoise o CSS background-image con noise SVG en base64)
- Navbar: fondo rgba(10,10,10,0.8) con backdrop-filter blur(12px), borde inferior 1px #2a2a2a, sticky top-0, z-50
  - Izquierda: ícono de engranaje (Lucide Settings) cian + texto "NEXUS" en DM Sans bold
  - Derecha: botón "Ingresar →" con gradiente cian (navega a /login)
- Contenido centrado vertical y horizontal:
  1. Badge pill animado: dot verde pulsante + "Semestre 2026-1 · En curso"
     (fondo rgba(34,197,94,0.1), borde rgba(34,197,94,0.25), border-radius 999px)
  2. Título "NEXUS" en Playfair Display, font-size clamp(5rem, 15vw, 11rem), line-height 0.9, color blanco
  3. Subtítulo "PLATAFORMA ACADÉMICA · SERGIO ARBOLEDA RNL" letter-spacing 0.3em, color #888, font-size 0.85rem
  4. Dos botones:
     - "Comenzar ahora →": gradiente #00d4ff→#0066ff, hover glow
     - "Ver escuelas >": ghost con borde, hover fondo #1a1a1a
     (ambos navegan a /login)

Animaciones con Framer Motion:
- Stagger: cada elemento aparece con delay 0.1s más que el anterior
- Cada elemento: initial { opacity: 0, y: 30 } animate { opacity: 1, y: 0 } transition { duration: 0.7, ease: "easeOut" }

Usar TypeScript. No usar librerías de terceros excepto las del stack definido.
```

### Prompt 3.4 — Login y Register pages

```
Crea las páginas de autenticación para NEXUS con TypeScript + React + Tailwind + Framer Motion.

src/pages/LoginPage.tsx:
Layout: pantalla completa, fondo #0a0a0a
- En desktop (lg+): 2 columnas 50/50
  - Columna izquierda: fondo sutil con gradiente diagonal oscuro, centrado vertical con título "NEXUS" en Playfair Display grande + tagline "Plataforma Académica · Sergio Arboleda" en gris
  - Columna derecha: centrado vertical con la card de login
- En mobile: solo la card de login centrada

Card de login (fondo #111111, borde #2a2a2a, border-radius 16px, padding 40px):
- Título "Bienvenido de nuevo" Playfair Display 28px
- Subtítulo "Ingresa a tu cuenta" gris
- Campos: Email (type email) y Contraseña (type password con toggle ojo)
- Botón "Ingresar" gradiente cian, ancho completo, con estado loading
- Error general en rojo con ícono AlertCircle de Lucide
- Link "¿No tienes cuenta? Regístrate →" gris, navega a /register

Al login exitoso: llamar authService.login(), guardar en store, redirigir según rol:
- SUPERGOD → /admin
- SCHOOL → /dashboard
- TEACHER → /mis-clases

Animación de entrada de la card: initial { opacity: 0, y: 20 } animate { opacity: 1, y: 0 }

src/pages/RegisterPage.tsx:
Mismo layout visual que LoginPage.
Campos: Nombre completo, Email, Contraseña, Confirmar contraseña
Select de Rol: "Soy Administrativo de Escuela" (SCHOOL) | "Soy Docente" (TEACHER)
Si SCHOOL seleccionado: mostrar select "Selecciona tu escuela" (cargar con schoolService.getAll())
Validación: las contraseñas deben coincidir antes de enviar
```

---

## FASE 4 — FRONTEND: NAVEGACIÓN JERÁRQUICA

### Prompt 4.1 — Dashboard y grids de navegación

```
Crea los componentes de navegación jerárquica para NEXUS con TypeScript + Framer Motion + Tailwind.

src/pages/DashboardPage.tsx:
- Navbar con el componente Navbar.tsx
- Título de sección "Seleccionar Sede" en Playfair Display
- Card grande clickeable: "Universidad Sergio Arboleda" + "Sede RNL"
  Fondo #111111, borde #2a2a2a, hover borde con glow cian
  Ícono de universidad (Lucide Building2), badge "Activa"
- Al click: navegar a /escuelas

src/pages/SchoolsPage.tsx:
- Breadcrumb: "Sede RNL"
- Título "Seleccionar Escuela"
- Grid de cards (2 cols mobile, 3 cols desktop)
- Cada card de escuela:
  * Borde izquierdo 3px del color de la escuela
  * Hover: borde del color de la escuela con box-shadow del mismo color (opacidad 0.3)
  * Nombre de la escuela, descripción corta si existe
- Animación stagger: cada card con delay de 0.05s × índice
- Al click: guardar en store y navegar a /bloques/:schoolId

src/pages/BlocksPage.tsx:
- Breadcrumb: "Sede RNL > [Nombre escuela]"
- Cargar bloques con blockService.getBySchool(schoolId)
- Cards de bloques con ícono de edificio y cantidad de salones como badge
- Mismo estilo hover que SchoolsPage

src/pages/RoomsPage.tsx:
- Breadcrumb: "Sede RNL > Escuela > [Bloque]"
- Cards cuadradas con número en JetBrains Mono grande (font-size 2.5rem)
- Subtexto: "Salón [número]"
- Al click: navegar a /salon/:roomId
```

---

## FASE 5 — FRONTEND: GRILLA DE HORARIOS

### Prompt 5.1 — ScheduleGrid y TimeSlot

```
Crea los componentes de horario para NEXUS con TypeScript + Tailwind. El horario cubre L–V × 6AM–10PM.

src/components/schedule/ScheduleGrid.tsx:
Props: { roomId: number, roomNumber: string, blockName: string }
- Cargar schedules con scheduleService.getByRoom(roomId)
- Renderizar tabla:
  * Header sticky: columna vacía + Lunes | Martes | Miércoles | Jueves | Viernes (centrados)
  * Primera columna sticky: franjas 6-7 AM, 7-8 AM, ..., 9-10 PM en JetBrains Mono
  * Celdas: componente TimeSlot
- Fondo de la tabla: #0a0a0a
- Bordes de celdas: 1px #2a2a2a
- Estado de carga: skeleton animation

src/components/schedule/TimeSlot.tsx:
Props: { schedule: Schedule | null, day: string, startHour: number, roomId: number, onRefresh: () => void }
Leer el userRole del store de Zustand

Estado LIBRE:
- Fondo: rgba(34, 197, 94, 0.05)
- Si userRole es SCHOOL o SUPERGOD: mostrar "+" con texto "Reservar" en verde tenue al hover
- Si TEACHER: celda vacía con fondo #111111

Estado OCUPADO:
- Fondo: rgba del color de la escuela con opacidad 0.12
- Borde izquierdo: 3px sólido del color de la escuela
- Mostrar:
  * Badge pill con nombre de la escuela (fondo semitransparente del color)
  * Nombre del docente en blanco
  * Nombre de la materia en gris
- Botón "Liberar" pequeño: solo si es SUPERGOD o (SCHOOL y es su propia reserva)
  Al click: scheduleService.delete(id) → llamar onRefresh()

src/components/schedule/BookingModal.tsx:
Props: { isOpen, onClose, day, startHour, roomId, onSuccess }
Usar Modal.tsx base
- Título: "Reservar — [Día] [startHour]:00 – [endHour]:00"
- Info (solo lectura): Salón, Bloque, Día, Hora
- Select de docente: cargar usuarios con role=TEACHER, mostrar nombre
- Input: Materia/Asignatura
- Botón "Confirmar reserva": gradiente cian, estado loading
- Al confirmar: scheduleService.create({...}) → onSuccess() → onClose()
- Manejar error 409: mostrar "Este horario ya está ocupado"
```

---

## FASE 6 — FRONTEND: VISTAS POR ROL

### Prompt 6.1 — Panel de administración SuperGod

```
Crea src/pages/AdminPage.tsx para NEXUS (solo rol SUPERGOD).

Layout:
- Proteger la ruta: si user.role !== 'SUPERGOD', redirigir a /dashboard
- Navbar con badge "SUPERGOD" en cian
- Tabs horizontales: Escuelas | Bloques | Salones | Usuarios
- Tab activa: borde inferior cian, texto blanco; inactiva: texto gris

Para cada tab, implementar DataTable reutilizable con:
- Botón "Nueva [entidad]" arriba a la derecha (gradiente cian)
- Tabla dark: header fondo #1a1a1a, filas alternas #111111/#0f0f0f
- Columnas relevantes por entidad + botones Editar (ícono Pencil) y Eliminar (ícono Trash2)
- Confirmar antes de eliminar: modal de confirmación simple
- Modal de crear/editar: usar Modal.tsx + campos con Input.tsx

Tab Escuelas: columnas Nombre, Descripción, Color (mostrar swatch), Acciones
  Color: incluir input type="color" en el formulario de crear/editar

Tab Bloques: Nombre, Acciones

Tab Salones: Número, Bloque, Acciones

Tab Usuarios: Nombre, Email, Rol (badge coloreado), Escuela, Acciones
  Al crear usuario desde admin: permitir crear SUPERGOD también
```

### Prompt 6.2 — Vista Docente y Buscador

```
Crea dos páginas para NEXUS con TypeScript + Tailwind + Framer Motion:

src/pages/MyClassesPage.tsx (rol TEACHER):
- Proteger: si role no es TEACHER, redirigir a /dashboard (SCHOOL y SUPERGOD tienen acceso general)
- Header: "Hola, [nombre del usuario]" en Playfair Display + badge "DOCENTE" en cian
- Subheader: "Estas son tus clases asignadas para este semestre"
- Cargar clases con searchService.getTeacherClasses(user.id)
- Tabla dark:
  Columnas: Materia | Salón | Bloque | Escuela (con chip de color) | Día | Horario
  Ordenar L→V y luego por hora
  Filas con hover: fondo #1a1a1a
- Estado vacío (clases = []): ícono Calendar de Lucide + "Aún no tienes clases asignadas" en gris + "El administrador de tu escuela te asignará clases próximamente"
- Animación: tabla aparece con fade-in stagger por filas

src/pages/SearchPage.tsx (todos los roles autenticados):
- Título "Buscar Docente" en Playfair Display
- Input de búsqueda grande, centrado, con ícono Search de Lucide adentro
  Placeholder: "Escribe el nombre del docente..."
  Fondo #111111, borde #2a2a2a, focus borde cian, font-size 1.1rem, padding generoso
- Debounce de 300ms antes de llamar searchService.searchTeachers(query)
- Estados:
  * Antes de buscar: mensaje "Busca un docente para ver sus clases asignadas"
  * Cargando: spinner cian
  * Sin resultados: ícono UserX + "No se encontró ningún docente con ese nombre"
  * Con resultados: lista de cards por docente
    - Cada card: nombre del docente, cantidad de clases, toggle para expandir tabla de clases
    - Tabla expandible con las mismas columnas que MyClassesPage
    - Animación de apertura con Framer Motion (height: auto)
```

---

## FASE 7 — INTEGRACIÓN

### Prompt 7.1 — App.tsx y configuración de rutas final

```
Crea src/App.tsx para NEXUS con React Router v6 y TypeScript.

Componente ProtectedRoute (src/components/layout/ProtectedRoute.tsx):
- Props: { children: ReactNode, allowedRoles?: string[] }
- Si no hay token en store: redirigir a /login
- Si hay token pero role no está en allowedRoles (cuando se especifica): redirigir a /dashboard
- Si todo OK: renderizar children

Rutas en App.tsx:
/ → redirigir a /login
/login → LoginPage (pública)
/register → RegisterPage (pública)

Rutas privadas (wrapper ProtectedRoute sin roles):
/dashboard → DashboardPage
/escuelas → SchoolsPage
/bloques/:schoolId → BlocksPage
/salones/:blockId → RoomsPage
/salon/:roomId → SchedulePage
/mis-clases → MyClassesPage
/buscar → SearchPage

Rutas con rol específico:
/admin → AdminPage (allowedRoles: ['SUPERGOD'])

Navbar.tsx:
- Logo: ícono Settings cian + "NEXUS" en DM Sans bold, navega a /dashboard
- Links según rol:
  * TEACHER: "Mis Clases" | "Buscar"
  * SCHOOL: "Explorar" | "Buscar"
  * SUPERGOD: "Explorar" | "Buscar" | "Admin"
- Avatar: círculo con iniciales del nombre + badge de rol
- Botón logout: ícono LogOut, llama logout() del store y redirige a /login
```

---

## FASE 8 — DESPLIEGUE

### Prompt 8.1 — Configuración de producción

```
Genera los archivos de configuración para desplegar NEXUS en producción:

1. backend/src/index.ts actualizado para producción:
   - CORS: origen desde FRONTEND_URL del .env (string o array)
   - En producción (NODE_ENV=production): solo el dominio de Vercel
   - En desarrollo: también http://localhost:5173
   - Agregar helmet para headers de seguridad: npm install helmet

2. backend/package.json actualizado:
   "scripts": {
     "build": "tsc",
     "start": "node dist/index.js",
     "dev": "nodemon src/index.ts",
     "migrate": "prisma migrate deploy",
     "seed": "ts-node prisma/seed.ts"
   }

3. frontend/index.html:
   Agregar en el <head>:
   - preconnect a fonts.googleapis.com y fonts.gstatic.com
   - <title>NEXUS — Plataforma Académica</title>
   - meta description

4. Instrucciones paso a paso para:
   - Supabase: crear proyecto, obtener DATABASE_URL de Connection Pooling, ejecutar migrate deploy
   - Railway: conectar repo, configurar variables, comando de inicio
   - Vercel: conectar repo (carpeta frontend), configurar VITE_API_URL

5. Checklist post-deploy:
   - [ ] Health check del backend: GET /health retorna 200
   - [ ] Login funciona en producción
   - [ ] CORS no da errores en la consola del browser
   - [ ] Google Fonts carga correctamente
```

---

## PROMPTS DE DEBUGGING

### Debug — Fuentes no cargan en producción

```
Mi app React + Vite desplegada en Vercel no carga Google Fonts (Playfair Display, DM Sans, JetBrains Mono). 
En desarrollo funciona pero en producción las fuentes no aparecen o cargan lento. 
¿Cómo configurar correctamente el preconnect en index.html y el @import en CSS para que las fuentes carguen de forma óptima en producción? ¿Debería usar font-display: swap?
```

### Debug — CORS en producción con Railway + Vercel

```
Tengo un error CORS en producción. Mi backend está en Railway y el frontend en Vercel.
En development funciona con localhost. La configuración de cors en Express está así: [pega tu código]
¿Cómo configurar cors para aceptar el dominio de Vercel exacto (https://mi-app.vercel.app) y también preview deployments de Vercel (*.vercel.app)?
```

### Debug — JWT no se envía en las peticiones Axios

```
El interceptor de Axios en mi app React + Zustand no adjunta el token JWT en los headers.
El interceptor está configurado en src/api/axios.ts y lee el token del store de Zustand.
El problema es que al crear la instancia de Axios, el store aún no tiene el token cargado del localStorage.
¿Cómo hacer que el interceptor lea el token en tiempo de ejecución de cada petición (no en la inicialización del módulo)?
```

### Debug — Prisma @@unique no previene duplicados

```
Tengo @@unique([roomId, day, startHour]) en mi modelo Schedule de Prisma pero aún se están creando duplicados.
¿Es suficiente con el constraint de la DB o también debo verificar en el código del controlador antes de insertar?
¿Cuál es la forma correcta de capturar el error P2002 de Prisma cuando se viola un constraint único y retornar un 409 al cliente?
```
