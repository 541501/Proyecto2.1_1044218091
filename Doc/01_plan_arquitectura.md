# Plan de Arquitectura
## NEXUS — Sistema de Asignación de Salones
### Universidad Sergio Arboleda · Sede RNL

---

## 1. Visión del Producto

**NEXUS** es una plataforma académica web para gestionar la asignación de salones por bloque, franja horaria y docente. Combina una arquitectura técnica robusta con una interfaz visual premium inspirada en plataformas modernas: dark theme profundo, tipografía serif de alto impacto y acentos cian/azul eléctrico.

---

## 2. Design System — Identidad Visual

### Paleta de Colores

| Token CSS | Valor | Uso |
|-----------|-------|-----|
| `--bg-base` | `#0a0a0a` | Fondo principal de la app |
| `--bg-surface` | `#111111` | Cards, paneles, sidebars |
| `--bg-elevated` | `#1a1a1a` | Modales, dropdowns, tooltips |
| `--border` | `#2a2a2a` | Bordes de cards y separadores |
| `--border-hover` | `#3a3a3a` | Borde en hover |
| `--accent-cyan` | `#00d4ff` | Color de acento principal |
| `--accent-blue` | `#0066ff` | Gradiente secundario del CTA |
| `--accent-gradient` | `linear-gradient(135deg, #00d4ff, #0066ff)` | Botón primario |
| `--text-primary` | `#ffffff` | Títulos y texto principal |
| `--text-secondary` | `#888888` | Subtítulos, labels, metadata |
| `--text-muted` | `#555555` | Placeholders, texto deshabilitado |
| `--success` | `#22c55e` | Horarios disponibles, badges activos |
| `--danger` | `#ef4444` | Horarios ocupados, errores |
| `--warning` | `#f59e0b` | Advertencias |

### Tipografía

| Rol | Fuente | Peso | Uso |
|-----|--------|------|-----|
| Display | `Playfair Display` | 700–900 | Título "NEXUS", headings de página |
| UI / Body | `DM Sans` | 400–600 | Navegación, formularios, texto |
| Monospace | `JetBrains Mono` | 400 | Códigos de salón (101, 102), horarios |

### Componentes UI Clave

- **Botón primario**: gradiente cian→azul, border-radius 8px, padding 12px 24px, texto blanco bold, sombra glow cian en hover
- **Botón ghost**: fondo transparente, borde `--border`, texto blanco, fondo `--bg-elevated` en hover
- **Card**: fondo `--bg-surface`, borde `--border`, border-radius 12px, transición de borde a `--accent-cyan` en hover con glow sutil
- **Badge pill**: fondo semitransparente del color del estado, texto pequeño, dot de color (verde activo, rojo ocupado)
- **Input**: fondo `--bg-elevated`, borde `--border`, glow cian en focus, text blanco
- **Navbar**: fondo `--bg-base` con backdrop-blur, borde inferior `--border`, logo con ícono de engranaje

---

## 3. Stack Tecnológico

### Frontend
| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Framework | React 18 + Vite | Rápido, moderno, HMR |
| Tipado | TypeScript | Robustez y autocompletado |
| Estilos | Tailwind CSS + CSS Variables | Design tokens del tema dark |
| Fuentes | Google Fonts | Playfair Display + DM Sans |
| Animaciones | Framer Motion | Transiciones premium (fade, slide, stagger) |
| Enrutamiento | React Router v6 | Navegación SPA jerárquica |
| Estado | Zustand | Sesión, navegación, selecciones |
| HTTP | Axios | Interceptores JWT automáticos |
| Íconos | Lucide React | Íconos limpios y consistentes |

### Backend
| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Runtime | Node.js 20 LTS | Ecosistema maduro |
| Framework | Express.js + TypeScript | API REST robusta |
| ORM | Prisma | Esquema tipado, migraciones automáticas |
| Auth | JWT + bcrypt | Estándar, stateless |
| Validación | Zod | Tipado compartido con frontend |

### Infraestructura (todo gratuito)
| Servicio | Plataforma |
|---------|-----------|
| Base de datos (PostgreSQL) | Supabase |
| Backend (Node.js) | Railway |
| Frontend (React) | Vercel |

---

## 4. Arquitectura del Sistema

```
┌──────────────────────────────────────────────────────────┐
│                    CLIENTE (Browser)                      │
│                                                          │
│  ┌─────────────────────────────────────────────────┐    │
│  │  React 18 + TypeScript + Vite                    │    │
│  │  Tailwind CSS · Framer Motion · Lucide React     │    │
│  │  Playfair Display + DM Sans (Google Fonts)       │    │
│  │  React Router v6 · Zustand · Axios               │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────┬────────────────────────────────┘
                          │ HTTPS · REST API (JSON)
                          │ Authorization: Bearer <JWT>
┌─────────────────────────▼────────────────────────────────┐
│               SERVIDOR (Express + TypeScript)             │
│                                                          │
│   authMiddleware (JWT verify)                            │
│   roleGuard (SUPERGOD | SCHOOL | TEACHER)                │
│                                                          │
│   /api/v1/auth     /api/v1/schools   /api/v1/blocks      │
│   /api/v1/rooms    /api/v1/schedules /api/v1/search      │
│                                                          │
│   Prisma Client (TypeScript ORM)                         │
└─────────────────────────┬────────────────────────────────┘
                          │
┌─────────────────────────▼────────────────────────────────┐
│               PostgreSQL (Supabase)                       │
│   users · schools · blocks · rooms · schedules            │
└──────────────────────────────────────────────────────────┘
```

---

## 5. Modelo de Datos (Prisma Schema)

```prisma
enum Role {
  SUPERGOD
  SCHOOL
  TEACHER
}

enum Day {
  LUNES
  MARTES
  MIERCOLES
  JUEVES
  VIERNES
}

model User {
  id           Int        @id @default(autoincrement())
  name         String
  email        String     @unique
  passwordHash String
  role         Role
  schoolId     Int?
  school       School?    @relation("SchoolUsers", fields: [schoolId], references: [id])
  schedules    Schedule[] @relation("TeacherSchedules")
  createdAt    DateTime   @default(now())
}

model School {
  id          Int        @id @default(autoincrement())
  name        String     // "Escuela de Ingeniería"
  description String?
  color       String?    // Color hex para identificación en grilla
  users       User[]     @relation("SchoolUsers")
  blocks      Block[]
  schedules   Schedule[]
}

model Block {
  id    Int    @id @default(autoincrement())
  name  String // "Bloque A"
  rooms Room[]
}

model Room {
  id        Int        @id @default(autoincrement())
  number    String     // "101", "102"
  blockId   Int
  block     Block      @relation(fields: [blockId], references: [id])
  schedules Schedule[]
}

model Schedule {
  id        Int      @id @default(autoincrement())
  roomId    Int
  room      Room     @relation(fields: [roomId], references: [id])
  day       Day
  startHour Int      // 6–21
  endHour   Int      // startHour + 1
  schoolId  Int
  school    School   @relation(fields: [schoolId], references: [id])
  teacherId Int
  teacher   User     @relation("TeacherSchedules", fields: [teacherId], references: [id])
  subject   String
  createdAt DateTime @default(now())

  @@unique([roomId, day, startHour])
}
```

---

## 6. Roles y Permisos

| Acción | SuperGod | School | Teacher |
|--------|:--------:|:------:|:-------:|
| CRUD escuelas, bloques, salones, usuarios | ✅ | ❌ | ❌ |
| Reservar franja horaria | ✅ | ✅ (solo su escuela) | ❌ |
| Cancelar reserva ajena | ✅ | ❌ | ❌ |
| Ver horario completo de un salón | ✅ | ✅ | ✅ |
| Ver sus clases asignadas (`/mis-clases`) | ✅ | ✅ | ✅ |
| Buscar docente por nombre | ✅ | ✅ | ✅ |

---

## 7. Árbol de Navegación

```
/ ──────────────────── Landing Page (Hero "NEXUS" dark)
├── /login ──────────── Login premium
├── /register ────────── Registro con selector de rol
│
├── /dashboard ───────── Panel principal
│   └── /sede ─────────── "Sergio Arboleda RNL" (card clickeable)
│       └── /escuela/:id ── Grid de escuelas
│           └── /bloque/:id ─── Grid de bloques
│               └── /salon/:id ─── Grilla L–V × 6AM–10PM
│
├── /mis-clases ──────── Clases del docente autenticado (Teacher)
├── /buscar ──────────── Buscador de docentes por nombre
│
└── /admin ───────────── Panel SuperGod
    ├── /admin/escuelas
    ├── /admin/bloques
    ├── /admin/salones
    └── /admin/usuarios
```

---

## 8. Árbol de Componentes Frontend

```
src/
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx           Navbar dark: logo NEXUS + links + avatar
│   │   └── ProtectedRoute.tsx   Guard por rol, redirige si no autorizado
│   ├── ui/                      Librería de componentes base
│   │   ├── Button.tsx           Variantes: primary (gradiente), ghost, danger
│   │   ├── Card.tsx             Card dark con glow en hover
│   │   ├── Badge.tsx            Pill: "Disponible" verde / "Ocupado" rojo
│   │   ├── Modal.tsx            Modal con backdrop-blur y animación
│   │   └── Input.tsx            Input dark con focus glow cian
│   ├── navigation/
│   │   ├── SchoolGrid.tsx       Cards de escuelas con ícono y color
│   │   ├── BlockGrid.tsx        Cards de bloques
│   │   ├── RoomGrid.tsx         Cards de salones (número en mono)
│   │   └── Breadcrumb.tsx       Ruta actual animada
│   ├── schedule/
│   │   ├── ScheduleGrid.tsx     Tabla L–V × 16 franjas horarias
│   │   ├── TimeSlot.tsx         Celda individual con estados visuales
│   │   └── BookingModal.tsx     Modal de reserva de franja
│   ├── search/
│   │   └── TeacherSearch.tsx    Buscador con debounce y resultados
│   └── admin/
│       └── DataTable.tsx        Tabla CRUD reutilizable
└── pages/
    ├── LandingPage.tsx          Hero con título "NEXUS" en Playfair Display
    ├── LoginPage.tsx
    ├── RegisterPage.tsx
    ├── DashboardPage.tsx
    ├── SchedulePage.tsx
    ├── MyClassesPage.tsx
    ├── SearchPage.tsx
    └── AdminPage.tsx
```

---

## 9. Endpoints REST

### `/api/v1/auth`
| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/register` | Crear cuenta (SCHOOL o TEACHER) | Público |
| POST | `/login` | Iniciar sesión → JWT | Público |
| GET | `/me` | Perfil del usuario activo | JWT |

### `/api/v1/schools · /blocks · /rooms`
| Método | Ruta | Roles |
|--------|------|-------|
| GET | `/` | Público |
| POST | `/` | SuperGod |
| PUT | `/:id` | SuperGod |
| DELETE | `/:id` | SuperGod |

### `/api/v1/schedules`
| Método | Ruta | Descripción | Roles |
|--------|------|-------------|-------|
| GET | `/room/:roomId` | Grilla completa de un salón | Público |
| POST | `/` | Reservar franja (con anti-solapamiento) | SuperGod, School |
| DELETE | `/:id` | Liberar franja | SuperGod, School (solo la propia) |

### `/api/v1/search`
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/teachers?name=` | Buscar docente y sus clases |
| GET | `/teachers/:id` | Clases de un docente específico |

---

## 10. Seguridad

- Contraseñas hasheadas con **bcrypt** (salt: 12)
- JWT firmado con secreto de 256 bits, expiración 8h
- Restricción `@@unique([roomId, day, startHour])` a nivel de base de datos
- Validación de todos los inputs con **Zod**
- CORS restringido al dominio de Vercel en producción
- Variables sensibles exclusivamente en `.env` del servidor
