# Estado de Ejecución
## NEXUS — Sistema de Asignación de Salones
### Universidad Sergio Arboleda · Sede RNL

---

> 📅 **Última actualización:** ___________
> 👤 **Responsable:** ___________
> 🔗 **Repositorio:** ___________
> 🌐 **URL de producción:** ___________

---

## Dashboard de Progreso

| Fase | Descripción | Estado | % |
|------|-------------|--------|---|
| 0 | Configuración del entorno | ⬜ | 0% |
| 1 | Backend — BD y Autenticación | ⬜ | 0% |
| 2 | Backend — API de Recursos | ⬜ | 0% |
| 3 | Frontend — Landing y Auth | ⬜ | 0% |
| 4 | Frontend — Navegación Jerárquica | ⬜ | 0% |
| 5 | Frontend — Grilla de Horarios | ⬜ | 0% |
| 6 | Frontend — Vistas por Rol | ⬜ | 0% |
| 7 | Integración y Pruebas | ⬜ | 0% |
| 8 | Despliegue | ⬜ | 0% |

**Leyenda:** ✅ Completado · 🔄 En progreso · ⬜ No iniciado · ❌ Bloqueado

---

## FASE 0 — Configuración del Entorno

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 0.1 | Crear repositorio Git y estructura de carpetas | ⬜ | |
| 0.2 | Instalar dependencias del backend (Express + TS + Prisma) | ⬜ | |
| 0.3 | Inicializar frontend con Vite + React + TypeScript | ⬜ | |
| 0.4 | Instalar dependencias del frontend (Framer Motion, Zustand, etc.) | ⬜ | |
| 0.5 | Configurar Tailwind CSS con tokens del design system NEXUS | ⬜ | |
| 0.6 | Agregar Google Fonts en index.css (Playfair Display + DM Sans) | ⬜ | |
| 0.7 | Crear variables CSS globales en index.css | ⬜ | |
| 0.8 | Configurar `.env` backend y `.env` frontend | ⬜ | |
| 0.9 | Configurar `tsconfig.json` en backend | ⬜ | |
| 0.10 | Crear `.gitignore` (node_modules, dist, .env) | ⬜ | |

---

## FASE 1 — Backend: Base de Datos y Autenticación

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 1.1 | Crear `schema.prisma` con modelos User, School, Block, Room, Schedule | ⬜ | |
| 1.2 | Ejecutar migración inicial (`prisma migrate dev --name init`) | ⬜ | |
| 1.3 | Crear `seed.ts` con 1 SuperGod + 5 escuelas con colores | ⬜ | |
| 1.4 | Seed: crear Bloques A, B, C por cada escuela | ⬜ | |
| 1.5 | Seed: crear salones 101–105 por cada bloque | ⬜ | |
| 1.6 | Ejecutar seed (`npx prisma db seed`) | ⬜ | |
| 1.7 | Crear `middleware/auth.ts` (verificar JWT) | ⬜ | |
| 1.8 | Crear `middleware/roles.ts` (función `requireRole`) | ⬜ | |
| 1.9 | Implementar `POST /api/v1/auth/register` | ⬜ | |
| 1.10 | Implementar `POST /api/v1/auth/login` | ⬜ | |
| 1.11 | Implementar `GET /api/v1/auth/me` | ⬜ | |
| 1.12 | Probar autenticación completa con Postman | ⬜ | |

---

## FASE 2 — Backend: API de Recursos

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 2.1 | CRUD de escuelas (`/api/v1/schools`) | ⬜ | |
| 2.2 | CRUD de bloques (`/api/v1/blocks`) con filtro `?schoolId=` | ⬜ | |
| 2.3 | CRUD de salones (`/api/v1/rooms`) con filtro `?blockId=` | ⬜ | |
| 2.4 | CRUD de usuarios (`/api/v1/users`) solo SuperGod | ⬜ | |
| 2.5 | `GET /api/v1/schedules/room/:roomId` con relaciones | ⬜ | |
| 2.6 | `POST /api/v1/schedules` con validación anti-solapamiento | ⬜ | |
| 2.7 | Validar que School solo reserve para su propia escuela | ⬜ | |
| 2.8 | `DELETE /api/v1/schedules/:id` con control de permisos | ⬜ | |
| 2.9 | `GET /api/v1/search/teachers?name=` con clases incluidas | ⬜ | |
| 2.10 | `GET /api/v1/search/teachers/:id` | ⬜ | |
| 2.11 | Validar todos los inputs con Zod | ⬜ | |
| 2.12 | Probar todos los endpoints con Postman/Thunder Client | ⬜ | |

---

## FASE 3 — Frontend: Landing y Autenticación

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 3.1 | Crear `useAppStore.ts` con Zustand (auth + navegación) | ⬜ | |
| 3.2 | Crear `src/api/axios.ts` con interceptores JWT | ⬜ | |
| 3.3 | Crear `ProtectedRoute.tsx` con guard por rol | ⬜ | |
| 3.4 | Implementar `Navbar.tsx` (logo NEXUS + links + avatar) | ⬜ | |
| 3.5 | **LandingPage**: Hero con título NEXUS en Playfair Display | ⬜ | Prioridad visual |
| 3.6 | LandingPage: Badge pill "Semestre · En curso" con dot verde | ⬜ | |
| 3.7 | LandingPage: Animaciones stagger con Framer Motion | ⬜ | |
| 3.8 | LandingPage: Botón CTA con gradiente cian y glow en hover | ⬜ | |
| 3.9 | **LoginPage**: Layout 2 columnas desktop | ⬜ | |
| 3.10 | LoginPage: Card dark con formulario email/contraseña | ⬜ | |
| 3.11 | LoginPage: Inputs dark con focus glow cian | ⬜ | |
| 3.12 | LoginPage: Manejo de errores con color danger | ⬜ | |
| 3.13 | LoginPage: Redirección por rol al login exitoso | ⬜ | |
| 3.14 | **RegisterPage**: Formulario con select de rol | ⬜ | |
| 3.15 | RegisterPage: Select de escuela condicional (si rol = SCHOOL) | ⬜ | |
| 3.16 | Configurar `App.tsx` con todas las rutas (públicas y privadas) | ⬜ | |

---

## FASE 4 — Frontend: Navegación Jerárquica

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 4.1 | `DashboardPage.tsx`: card de sede "Sergio Arboleda RNL" | ⬜ | |
| 4.2 | `SchoolGrid.tsx`: grid de escuelas con colores y animación | ⬜ | |
| 4.3 | Cards de escuela con borde del color de la escuela en hover | ⬜ | |
| 4.4 | `BlockGrid.tsx`: grid de bloques con badge de cantidad de salones | ⬜ | |
| 4.5 | `RoomGrid.tsx`: cards de salones con número en JetBrains Mono | ⬜ | |
| 4.6 | `Breadcrumb.tsx`: ruta animada Sede > Escuela > Bloque | ⬜ | |
| 4.7 | Persistir selecciones en Zustand al navegar | ⬜ | |
| 4.8 | Animación stagger en todos los grids | ⬜ | |

---

## FASE 5 — Frontend: Grilla de Horarios

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 5.1 | `ScheduleGrid.tsx`: tabla L–V × 6AM–10PM | ⬜ | |
| 5.2 | Header sticky con los días de la semana | ⬜ | |
| 5.3 | Primera columna sticky con las franjas horarias | ⬜ | |
| 5.4 | `TimeSlot.tsx`: estado libre (verde sutil) | ⬜ | |
| 5.5 | `TimeSlot.tsx`: estado ocupado (color escuela + info) | ⬜ | |
| 5.6 | `TimeSlot.tsx`: borde izquierdo del color de la escuela | ⬜ | |
| 5.7 | Ocultar botón "Reservar" al rol Teacher | ⬜ | |
| 5.8 | `BookingModal.tsx`: modal dark con backdrop-blur | ⬜ | |
| 5.9 | BookingModal: select de docentes (GET /users?role=TEACHER) | ⬜ | |
| 5.10 | BookingModal: estado de carga en botón submit | ⬜ | |
| 5.11 | Actualizar grilla después de reservar sin recargar página | ⬜ | |
| 5.12 | Botón "Liberar" con confirmación para SuperGod / School | ⬜ | |

---

## FASE 6 — Frontend: Vistas por Rol

| # | Tarea | Estado | Notas |
|---|-------|--------|-------|
| 6.1 | `AdminPage.tsx`: tabs Escuelas / Bloques / Salones / Usuarios | ⬜ | |
| 6.2 | Tabla de escuelas con botones Editar / Eliminar | ⬜ | |
| 6.3 | Modal de crear/editar escuela (con selector de color) | ⬜ | |
| 6.4 | Tabla de bloques, salones y usuarios (mismo patrón) | ⬜ | |
| 6.5 | Confirmación antes de eliminar cualquier entidad | ⬜ | |
| 6.6 | `MyClassesPage.tsx`: tabla de clases del docente | ⬜ | |
| 6.7 | MyClassesPage: orden L→V, chips de color por escuela | ⬜ | |
| 6.8 | MyClassesPage: estado vacío con mensaje amigable | ⬜ | |
| 6.9 | `SearchPage.tsx`: input de búsqueda centrado y grande | ⬜ | |
| 6.10 | SearchPage: resultados con debounce 300ms | ⬜ | |
| 6.11 | SearchPage: tabla expandible de clases por docente | ⬜ | |
| 6.12 | SearchPage: estado vacío / sin resultados | ⬜ | |

---

## FASE 7 — Integración y Pruebas

| # | Prueba | Estado | Resultado |
|---|--------|--------|-----------|
| 7.1 | Landing Page carga con animaciones y fuentes correctas | ⬜ | |
| 7.2 | Registro exitoso con rol SCHOOL | ⬜ | |
| 7.3 | Registro exitoso con rol TEACHER | ⬜ | |
| 7.4 | Login → redirección correcta por rol | ⬜ | |
| 7.5 | Navegación completa: Sede → Escuela → Bloque → Salón | ⬜ | |
| 7.6 | School reserva franja libre exitosamente | ⬜ | |
| 7.7 | Doble reserva → error 409 mostrado al usuario | ⬜ | |
| 7.8 | Teacher no ve botón de reserva | ⬜ | |
| 7.9 | SuperGod puede liberar cualquier reserva | ⬜ | |
| 7.10 | Teacher ve sus clases en /mis-clases | ⬜ | |
| 7.11 | Buscador retorna clases correctas | ⬜ | |
| 7.12 | Acceso a /admin siendo Teacher → redirige | ⬜ | |
| 7.13 | Token expirado → redirige a /login | ⬜ | |
| 7.14 | Design: dark theme consistente en todas las pantallas | ⬜ | |
| 7.15 | Design: responsive en mobile y tablet | ⬜ | |
| 7.16 | Design: colores de escuelas en grilla de horarios | ⬜ | |

---

## FASE 8 — Despliegue

| # | Tarea | Estado | URL |
|---|-------|--------|-----|
| 8.1 | Crear proyecto en Supabase (PostgreSQL) | ⬜ | |
| 8.2 | Ejecutar `prisma migrate deploy` en producción | ⬜ | |
| 8.3 | Ejecutar seed en producción | ⬜ | |
| 8.4 | Desplegar backend en Railway | ⬜ | |
| 8.5 | Configurar variables de entorno en Railway | ⬜ | |
| 8.6 | Desplegar frontend en Vercel | ⬜ | |
| 8.7 | Actualizar CORS con URL de Vercel | ⬜ | |
| 8.8 | Verificar que Google Fonts cargue en producción | ⬜ | |
| 8.9 | Prueba de flujo completo en producción | ⬜ | |
| 8.10 | Compartir URL con el equipo/profesor | ⬜ | |

---

## Registro de Problemas

| Fecha | Fase | Descripción | Estado | Solución |
|-------|------|-------------|--------|----------|
| | | | | |

---

## Decisiones Técnicas

> Registrar aquí cambios de diseño, decisiones de arquitectura o ajustes de alcance.

- 
- 
