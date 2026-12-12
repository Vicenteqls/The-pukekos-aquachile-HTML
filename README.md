# 🐟 AquaChile · Plataforma de Selección Psicolaboral & Portal de Empleos (MVP Full Stack VcM)

> **Equipo The Pukekos** · DSY1104 Desarrollo Full Stack II · Duoc UC Sede Puerto Montt · Vinculación con el Medio 2026  
> **Evaluación Parcial N° 3** — Integración Backend monolítico Node.js, Frontend React, Persistencia SQLite, Swagger/OpenAPI, Seguridad JWT, Almacenamiento de CVs, Integración de IA y Notificaciones con Resend.

Aplicación web Full Stack monolítica que digitaliza y centraliza el proceso integral de **reclutamiento, selección y evaluación psicolaboral** para AquaChile: portal público de vacantes laborales, recepción y almacenamiento seguro de currículums, panel administrativo por roles, evaluación psicológica con estados trazables, asistente inteligente con IA para entrevistas y citaciones automáticas por correo electrónico.

---

## 📑 Tabla de Contenidos

1. [Arquitectura del Sistema](#1-arquitectura-del-sistema)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Instalación y Puesta en Marcha](#3-instalación-y-puesta-en-marcha)
4. [Credenciales y Roles de Prueba](#4-credenciales-y-roles-de-prueba)
5. [Endpoints REST y Documentación Swagger](#5-endpoints-rest-y-documentación-swagger)
6. [Flujo Funcional Integrado](#6-flujo-funcional-integrado)
7. [Almacenamiento de CV y Seguridad](#7-almacenamiento-de-cv-y-seguridad)
8. [Módulo de Inteligencia Artificial](#8-módulo-de-inteligencia-artificial)
9. [Notificaciones Transaccionales con Resend](#9-notificaciones-transaccionales-con-resend)
10. [Calidad de Software y Cobertura de Pruebas (≥ 85%)](#10-calidad-de-software-y-cobertura-de-pruebas--85)
11. [Estructura del Proyecto](#11-estructura-del-proyecto)
12. [Guion de Presentación (30 Minutos)](#12-guion-de-presentación-30-minutos)

---

## 1. Arquitectura del Sistema

La solución adopta un patrón **Monolito Modular** desacoplado en dos capas principales:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React 18 + Vite)                      │
│  - Portal Público de Empleos (Sin login)                               │
│  - Panel de Intranet: Dashboard KPIs, Candidatos, Solicitudes,        │
│    Ofertas, Postulaciones & IA, Entrevistas Google Meet               │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Solicitudes HTTP (Fetch / REST)
                                    │ Headers: Bearer <JWT>
┌───────────────────────────────────▼────────────────────────────────────┐
│                       BACKEND (Node.js + Express.js)                   │
│  - Middleware: CORS, JSON parser, authMiddleware, requireRole, Multer │
│  - Controladores: Auth, Ofertas, Postulaciones, Candidatos,           │
│    Solicitudes, Dashboard, IA, EmailService                            │
│  - Documentación Swagger / OpenAPI 3.0 interactiva                     │
└───────────────────┬───────────────────────────────┬────────────────────┘
                    │                               │
┌───────────────────▼──────────────┐   ┌────────────▼────────────────────┐
│   BASE DE DATOS RELACIONAL       │   │   ALMACENAMIENTO PERSISTENTE    │
│   SQLite (node:sqlite)           │   │   uploads/postulantes/{id_slug} │
│   - Modo WAL, Foreign Keys activas│   │   - CVs físicos (PDF, DOCX)     │
│   - Índices de alto rendimiento  │   │   - Descarga protegida por JWT  │
└──────────────────────────────────┘   └─────────────────────────────────┘
```

---

## 2. Stack Tecnológico

### Backend
- **Entorno de ejecución:** Node.js (v18+ / v20+ / v26)
- **Framework de servidor:** Express.js 4.19
- **Base de datos:** SQLite relacional mediante el driver nativo de alto rendimiento `node:sqlite` (`aquachile.sqlite`)
- **Seguridad & Auth:** JSON Web Tokens (`jsonwebtoken`) y cifrado de contraseñas con `bcryptjs`
- **Gestión de archivos:** Multer (filtros por extensión `.pdf`, `.docx`, `.doc`, `.txt` y límite de 5 MB)
- **Documentación de API:** Swagger UI Express con especificación OpenAPI 3.0
- **Servicio de Correos:** API oficial de **Resend** para notificaciones transaccionales
- **Testing Backend:** Vitest con Supertest y motor de cobertura V8

### Frontend
- **Librería UI:** React 18.3 (Hooks, estado desacoplado, componentes modulares)
- **Bundler y Dev Server:** Vite 6
- **Diseño & Estilos:** Bootstrap 5.3.3 + Bootstrap Icons
- **Integraciones externas:** Google Identity Services (Google Calendar API & Google Meet)
- **Testing Frontend:** Vitest, React Testing Library, `@testing-library/user-event` y JSDOM

---

## 3. Instalación y Puesta en Marcha

### Prerrequisitos
- Node.js 18 o superior instalado.
- Gestor de paquetes `npm`.

### 1. Clonar el Repositorio
```bash
git clone https://github.com/Vicenteqls/pukekos-beta.git
cd pukekos-beta
```

### 2. Configurar Variables de Entorno

**Frontend (raíz del proyecto):**
Copia el archivo `.env.example` a `.env`:
```bash
cp .env.example .env
```
Contenido de `.env`:
```env
VITE_API_URL=http://localhost:3001/api
VITE_GOOGLE_CLIENT_ID=814083770408-48pcn5fov61djocug8el0ac0vhl7kjqb.apps.googleusercontent.com
# Opcional: habilita Teams automático (Microsoft Graph). Sin esto, el botón abre Teams con la reunión prellenada.
VITE_MS_CLIENT_ID=
```

**Backend (`backend/`):**
Copia el archivo `backend/.env.example` a `backend/.env`:
```bash
cd backend
cp .env.example .env
cd ..
```
Contenido de `backend/.env`:
```env
PORT=3001
DB_FILE=./src/data/aquachile.sqlite
JWT_SECRET=aquachile_secret_key_vcm_2026
RESEND_API_KEY=re_UChr9VbY_NMhFCynR8FDkDQhbyaXTwipS
RESEND_FROM_EMAIL=onboarding@resend.dev
RESEND_TEST_EMAIL=vi.paredest@duocuc.cl
```

### 3. Instalar Dependencias

```bash
# Dependencias del Frontend
npm install

# Dependencias del Backend
cd backend && npm install && cd ..
```

### 4. Ejecutar el Proyecto en Modo Desarrollo

Se recomienda iniciar ambos servidores en terminales separadas:

**Terminal 1 (Backend Node.js):**
```bash
cd backend
npm start
# Servidor escuchando en: http://localhost:3001/api
# Documentación Swagger en: http://localhost:3001/api/docs
```

**Terminal 2 (Frontend React):**
```bash
npm run dev
# Portal de Empleos disponible en: http://localhost:5173
```

---

## 4. Credenciales y Roles de Prueba

Para facilitar la evaluación y revisión docente, la pantalla de inicio de sesión (`/login`) cuenta con botones de **autocompletar** para cada perfil institucional:

| Rol | Correo Ficticio | Contraseña | Permisos y Alcance en el Sistema |
|---|---|---|---|
| **Analista de Reclutamiento** | `analista@aquachile.cl` | `analista123` | Publicar/editar ofertas, ver candidatos, descargar CVs, consultar Asistente IA, crear solicitudes y agendar entrevistas. |
| **Profesional Evaluador** | `evaluador@aquachile.cl` | `evaluador123` | Acceso a solicitudes asignadas, registro de evaluaciones técnicas/psicolaborales, cambio de estado y citaciones. |
| **Jefatura / Contraparte** | `jefatura@aquachile.cl` | `jefatura123` | Perfil de consulta y supervisión ejecutiva; acceso a Dashboard con indicadores consolidados y reportes. |
| **Administrador Académico** | `admin@duoc.cl` | `admin123` | Acceso total al sistema, eliminación administrativa de registros y gestión global. |

---

## 5. Endpoints REST y Documentación Swagger

Toda la API se encuentra documentada interactivamente bajo el estándar **OpenAPI 3.0** en:
👉 **[http://localhost:3001/api/docs](http://localhost:3001/api/docs)**

### Principales Endpoints Implementados:

| Método | Endpoint | Descripción | Seguridad / Rol |
|---|---|---|---|
| `POST` | `/api/auth/login` | Autenticación de usuarios internos, retorno de token JWT | Público |
| `GET` | `/api/auth/me` | Validación de sesión activa del token Bearer | JWT Requerido |
| `GET` | `/api/ofertas` | Listado de ofertas vigentes con filtros (búsqueda, categoría, modalidad) | Público / Opcional |
| `POST` | `/api/ofertas` | Crear nueva vacante con todos los campos del perfil laboral | JWT (Analista / Admin) |
| `PUT` | `/api/ofertas/:id` | Actualizar datos de una oferta laboral | JWT (Analista / Admin) |
| `PATCH`| `/api/ofertas/:id/estado` | Publicar o despublicar oferta | JWT (Analista / Admin) |
| `POST` | `/api/postulaciones` | Registro de postulación pública y subida multipart de CV (Multer) | Público |
| `GET` | `/api/postulaciones` | Listado de postulaciones recibidas vinculadas a ofertas y candidatos | JWT (Interno) |
| `GET` | `/api/postulaciones/:id/cv` | Descarga segura del archivo físico del CV persistido en el servidor | JWT (Interno) |
| `POST` | `/api/postulaciones/notificar-entrevista` | Envío de citación formal con enlace Google Meet vía Resend | JWT (Interno) |
| `POST` | `/api/ia/analizar-cv` | Ejecución de Asistente IA: cálculo de adecuación %, criterios y preguntas | JWT (Interno) |
| `GET` | `/api/solicitudes` | Listado de solicitudes de evaluación con filtros por estado y cargo | JWT (Interno) |
| `PUT` | `/api/solicitudes/:id/evaluacion` | Registrar resultado psicolaboral y avanzar a *Finalizada* | JWT (Evaluador / Admin) |
| `GET` | `/api/dashboard/resumen` | Indicadores consolidados de gestión (Total, Pendientes, En proceso, etc.) | JWT (Interno) |

---

## 6. Flujo Funcional Integrado

1. **Publicación de Vacantes:** El Analista crea una oferta desde el panel de administración completando cargo, cupos, remuneración, funciones, requisitos y beneficios. La oferta pasa a estado *Publicada*.
2. **Postulación Ciudadana (Portal de Empleos):** Cualquier postulante ingresa sin login, busca y filtra por categoría, visualiza el detalle y presiona **«Postular»**.
3. **Recepción & Persistencia de CV:** El postulante ingresa sus datos y adjunta su CV de prueba. El backend crea automáticamente una carpeta física única (`uploads/postulantes/{candidatoId}_{nombre}_{timestamp}/`), guarda el archivo y crea automáticamente la solicitud de evaluación en estado *Pendiente*.
4. **Confirmación Inmediata con Resend:** El postulante recibe un correo electrónico corporativo con diseño de AquaChile acusando recibo de sus antecedentes.
5. **Revisión & Asistente IA:** Desde el panel interno, el Analista consulta la postulación, descarga el CV original y activa el botón **«Asistente IA»** para obtener un puntaje orientativo de idoneidad y preguntas sugeridas para la entrevista.
6. **Agendamiento de Entrevista:** El evaluador programa la entrevista sincronizándola con **Google Calendar**, genera una sala de **Google Meet** y despacha la citación por correo con Resend.
7. **Evaluación & Dashboard:** El evaluador completa las fechas, observaciones y resultado (*Recomendable / No recomendable*), pasando la solicitud a *Finalizada*. Los indicadores del Dashboard y las tarjetas KPI se actualizan en tiempo real.

---

## 7. Almacenamiento de CV y Seguridad

- **Carpetas Persistentes Automáticas:** En [backend/src/controllers/postulacionesController.js](file:///home/vicenteqls/Documentos/vcm-psicolaboral-Clase-6-Finalizada/backend/src/controllers/postulacionesController.js), al recibir un archivo, el sistema genera la ruta en disco:
  ```
  backend/uploads/postulantes/{candidatoId}_{nombreSanitizado}_{timestamp}/{nombreArchivoLimpio}
  ```
- **Privacidad de Acceso:** Los archivos no están expuestos en una carpeta estática pública. La única forma de descargarlos es a través del endpoint controlado `GET /api/postulaciones/:id/cv`, que exige autenticación mediante JWT y rol con permisos.
- **Validación de Archivos:** [backend/src/middlewares/uploadMiddleware.js](file:///home/vicenteqls/Documentos/vcm-psicolaboral-Clase-6-Finalizada/backend/src/middlewares/uploadMiddleware.js) restringe formatos a `.pdf`, `.docx`, `.doc` y `.txt`, con un tamaño máximo estricto de 5 MB.

---

## 8. Módulo de Inteligencia Artificial

Implementado en [backend/src/controllers/iaController.js](file:///home/vicenteqls/Documentos/vcm-psicolaboral-Clase-6-Finalizada/backend/src/controllers/iaController.js) y visualizado en el panel interno mediante [src/components/PostulacionesPanel.jsx](file:///home/vicenteqls/Documentos/vcm-psicolaboral-Clase-6-Finalizada/src/components/PostulacionesPanel.jsx):

- **Puntuación Orientativa de Adecuación (0 – 100 %):** Evalúa la correspondencia entre requisitos del cargo y antecedentes técnicos del postulante (piscicultura, inocuidad, mantenimiento, biomasa, etc.).
- **Detección de Criterios Clave:** Lista las competencias técnicas identificadas en el perfil.
- **Preguntas Sugeridas por Competencias:** Genera una batería de 4 preguntas especializadas según la familia del cargo para orientar la entrevista técnica/psicolaboral.
- **Marco Ético y Transparencia:**
  - El sistema muestra una advertencia explícita en pantalla: **la IA es un apoyo al analista y bajo ninguna circunstancia toma decisiones automáticas de contratación o descarte**.
  - La revisión humana es 100 % obligatoria.
  - El procesamiento se realiza localmente respetando la privacidad de datos.

---

## 9. Notificaciones Transaccionales con Resend

Integrado mediante el servicio modular [backend/src/services/emailService.js](file:///home/vicenteqls/Documentos/vcm-psicolaboral-Clase-6-Finalizada/backend/src/services/emailService.js):

- **Disparo en Postulación:** Cuando un postulante envía su formulario, el sistema genera un correo HTML responsivo con la confirmación oficial del proceso.
- **Citación a Entrevistas:** Desde el modal de agendamiento, se puede enviar una citación formal que incluye la fecha, hora y el enlace directo a la sala de **Google Meet**.
- **Resiliencia & Fallback:** Si no se dispone de conexión o API Key, el servicio emula el despacho registrando la operación en consola sin interrumpir las operaciones de negocio.

---

## 10. Calidad de Software y Cobertura de Pruebas (≥ 85%)

Ambos proyectos cuentan con suites de pruebas unitarias y funcionales automatizadas que **superan con creces el umbral mínimo del 85 % exigido por la pauta**:

```bash
# 1. Ejecutar pruebas con reporte de cobertura en el Backend
cd backend
npm run test:coverage

# 2. Ejecutar pruebas con reporte de cobertura en el Frontend
npm run test:coverage
```

### Resultados de Cobertura Obtenidos:

| Proyecto / Capa | Tests Automatizados | Cobertura en Líneas | Cobertura en Sentencias | Estado |
|---|:---:|:---:|:---:|:---:|
| **Backend (Node.js + SQLite)** | **68 / 68 pasados (100 %)** | **92.39 %** | **91.34 %** | ✅ **APROBADO (Excede 85 %)** |
| **Frontend (React 18 + RTL)** | **80 / 80 pasados (100 %)** | **87.81 %** | **86.13 %** | ✅ **APROBADO (Excede 85 %)** |

- **Escenarios frontend probados:** Login y validación de roles, navegación pública vs. intranet, publicación y filtrado de ofertas, formulario de postulación con subida de archivo, descarga de CV, asistente de IA, cambio de estados en solicitudes y agendamiento Google Meet.
- **Escenarios backend probados:** Auth JWT, endpoints CRUD, integridad referencial de base de datos, middleware Multer y rechazo de extensiones peligrosas, servicio de correos Resend y manejo de errores 400/401/403/404/500.

---

## 11. Estructura del Proyecto

```
vcm-psicolaboral-aquachile/
├── backend/
│   ├── src/
│   │   ├── controllers/         # Controladores (auth, ofertas, postulaciones, IA, etc.)
│   │   ├── data/                # Driver SQLite (db.js), store y semillas iniciales
│   │   ├── docs/                # Especificación Swagger / OpenAPI 3.0
│   │   ├── middlewares/         # JWT authMiddleware, requireRole, Multer y errorHandler
│   │   ├── routes/              # Routers Express modulares
│   │   ├── services/            # emailService.js (Resend API)
│   │   ├── app.js               # Ensamblado de Express, CORS y middlewares
│   │   └── index.js             # Punto de entrada HTTP y arranque de base de datos
│   ├── tests/                   # 7 suites de pruebas Vitest + Supertest
│   ├── uploads/postulantes/     # Almacenamiento persistente de CVs en carpetas únicas
│   └── package.json             # Dependencias backend
│
├── src/
│   ├── components/              # AppNavbar, OfertasAdminPanel, PostulacionesPanel, etc.
│   ├── pages/                   # PortalEmpleosPage, DashboardPage, LoginPage
│   ├── services/                # api.js (cliente HTTP centralizado con token JWT)
│   ├── test/                    # 13 suites de pruebas RTL + user-event
│   ├── App.jsx                  # Coordinador de sesión y vistas
│   └── main.jsx                 # Entrada Vite + React
│
├── package.json                 # Dependencias frontend y scripts
└── README.md                    # Documentación técnica oficial
```

---

## 12. Guion de Presentación (30 Minutos)

Para la **Situación Evaluativa 2 (Presentación ante el docente)**, la ponderación es del 60 % con evaluación individual:

| Bloque / Tiempo | Tema a Exponer | Puntos Clave a Demostrar | Criterio Rúbrica |
|---|---|---|---|
| **0 – 5 min** | **Problemática & Arquitectura Monolítica** | Explicar el caso de negocio de AquaChile, arquitectura Full Stack Node.js + SQLite, relaciones de base de datos y modelo de carpetas para CVs. | `IE3.1.2` (10%) |
| **5 – 12 min** | **API REST, Swagger y Seguridad JWT** | Abrir `/api/docs`, mostrar endpoints documentados, probar autenticación, obtención de token JWT y demostración de rechazo con código `401` y `403`. | `IE3.2.3 + IE3.3.4` (10%) |
| **12 – 20 min** | **Demostración Integrada en Vivo** | 1. Crear oferta en panel admin.<br>2. Verla en el Portal Público sin login.<br>3. Postular subiendo CV de prueba.<br>4. Mostrar llegada del correo de confirmación con Resend.<br>5. Descargar CV desde intranet.<br>6. Ejecutar Asistente IA.<br>7. Agendar entrevista y cambiar estado a *Finalizada*. | `IE3.2.4` (12%) |
| **20 – 25 min** | **Fundamentación de IA y Estrategia de Pruebas** | Explicar criterios orientativos del modelo IA, advertencia ética, ejecutar `npm run test:coverage` en vivo mostrando >85% en ambas capas. | `EA3 Testing & IA` (8%) |
| **25 – 30 min** | **Puesta en Marcha & Ronda de Preguntas** | Repaso de manuales, configuración de variables de entorno, aportes individuales verificables en Git y cierre profesional. | `EA3 Manuales & Git` (20%) |

---

*Desarrollado con dedicación por el equipo **The Pukekos** para la vinculación con el medio de **AquaChile S.A.** y **Duoc UC**.*
