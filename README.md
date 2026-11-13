# 🐟 AquaChile · Gestión de Evaluaciones Psicolaborales (MVP VcM)

> **Equipo The Pukekos** · DSY1104 Desarrollo Full Stack II · Duoc UC Sede Puerto Montt · Vinculación con el Medio 2026  
> **Evaluación Parcial N° 2 (30%)** — Avance frontend React, React Router y Pruebas Unitarias con Vitest

Aplicación web frontend que digitaliza y agiliza el flujo de **evaluaciones psicolaborales** de AquaChile para cargos operativos y estratégicos: registro de postulantes, creación de solicitudes, control de estados con trazabilidad completa, dictamen psicolaboral e indicadores clave de gestión.

> 🗄️ **Base de Datos Integrada:** La aplicación cuenta con una **Base de Datos real en el navegador (IndexedDB con Dexie.js)** llamada `AquaChilePsicolaboral_DB`, que persiste candidatos y solicitudes entre recargas de página y sesiones. Además, se incluye el modelo relacional SQL en [`database/schema.sql`](database/schema.sql) para la etapa de backend.

## 📚 Documentación de entrega

La entrega del proyecto incluye la documentación requerida para la evaluación de AquaChile. Los documentos principales se encuentran en la carpeta [`docs/`](docs/):

- [ERS.md](docs/ERS.md) — Especificación de requisitos del sistema.
- [manual-de-usuario.md](docs/manual-de-usuario.md) — Guía de uso del MVP.
- [documentacion-apis.md](docs/documentacion-apis.md) — Propuesta de API REST y contratos del backend.
- [apis-e-integracion.md](docs/apis-e-integracion.md) — Arquitectura, seguridad e integración backend/frontend.
- [guion-presentacion.md](docs/guion-presentacion.md) — Guion para la defensa oral y preguntas abiertas.
- [informe-pruebas.md](docs/informe-pruebas.md) — Evidencia de pruebas funcionales y calidad del software.

---

## 📑 Índice

1. [El Problema y Contexto AquaChile](#1-el-problema-y-contexto-aquachile)
2. [Solución Propuesta y Flujo](#2-solución-propuesta-y-flujo)
3. [Cómo Ejecutar el Proyecto Localmente](#3-cómo-ejecutar-el-proyecto-localmente)
4. [Base de Datos IndexedDB y Modelo Relacional](#4-base-de-datos-indexeddb-y-modelo-relacional)
5. [Estructura del Proyecto y Enrutamiento](#5-estructura-del-proyecto-y-enrutamiento)
6. [Contenidos de Clase Aplicados (Clases 1 a 9)](#6-contenidos-de-clase-aplicados-clases-1-a-9)
7. [Pruebas Automatizadas con Vitest (40 Tests)](#7-pruebas-automatizadas-con-vitest-40-tests)
8. [Roles y Permisos en la Aplicación](#8-roles-y-permisos-en-la-aplicación)
9. [Matriz ERS: Alcance Actual vs. Etapa Full Stack](#9-matriz-ers-alcance-actual-vs-etapa-full-stack)
10. [Guion de Presentación y Defensa Individual](#10-guion-de-presentación-y-defensa-individual)

---

## 1. El Problema y Contexto AquaChile

AquaChile necesita evaluar las competencias psicolaborales de quienes postulan a faenas críticas: **Jefaturas de Centros de Cultivo**, **Supervisores de Calidad en Plantas**, **Técnicos de Mantención Electromecánica** y **Coordinadores Logísticos**.

**Dificultades históricas detectadas:**
- **Falta de registro único:** Los antecedentes de los candidatos estaban dispersos en múltiples planillas.
- **Pérdida de trazabilidad de estados:** Los analistas y jefaturas desconocían si una evaluación estaba pedida, en proceso de entrevista o ya finalizada con informe.
- **Cierre sin dictamen:** Evaluaciones que se daban por concluidas sin registrar formalmente el resultado de idoneidad y fecha.
- **Sin indicadores centralizados:** La jefatura de personas no contaba con visibilidad inmediata de solicitudes pendientes o en riesgo de demora.

---

## 2. Solución Propuesta y Flujo

Implementación de un flujo unificado y navegable en React:

```
┌─────────────────┐       ┌───────────────────────┐       ┌────────────────────────┐       ┌──────────────────┐
│   Candidato     │ ────► │ Solicitud Evaluación  │ ────► │  Seguimiento de Estado │ ────► │  Indicadores KPI │
│  (Ficha y área) │       │ (Cargo, Evaluador)    │       │  Pendiente → En Proceso│       │ (Resumen para la │
│                 │       │                       │       │  → Finalizada + Dict.  │       │  toma decisión)  │
└─────────────────┘       └───────────────────────┘       └────────────────────────┘       └──────────────────┘
```

---

## 3. Cómo Ejecutar el Proyecto Localmente

### Requisitos Previos
- **Node.js:** Versión 18 o superior instalada.
- **npm:** Gestor de paquetes incluido con Node.

### Comandos de Ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/<usuario>/The-pukekos-aquachile-HTML.git
cd The-pukekos-aquachile-HTML

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo Vite
npm run dev
# Abrir en el navegador: http://localhost:5173
```

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo local (HMR activo). |
| `npm test` | Ejecuta la suite de 36 pruebas unitarias con Vitest. |
| `npm run test:watch` | Modo interactivo de pruebas en tiempo real. |
| `npm run build` | Compila el bundle optimizado para producción en `/dist`. |
| `npm run preview` | Previsualiza localmente el build de producción. |

### 🔑 Usuarios Simulados de Demostración

La pantalla de login incluye botones de **Autocompletar** para probar cada perfil:

| Rol | Correo Electrónico | Contraseña | Permisos Principales |
|---|---|---|---|
| **Analista de Reclutamiento** | `analista@aquachile.cl` | `analista123` | Registra/edita candidatos y crea solicitudes. |
| **Profesional Evaluador** | `evaluador@aquachile.cl` | `evaluador123` | Evalúa, cambia estados y emite dictámenes. |
| **Jefatura / Contraparte** | `jefatura@aquachile.cl` | `jefatura123` | Vista gerencial de consulta e indicadores. |
| **Administrador Académico** | `admin@duoc.cl` | `admin123` | Control total del sistema MVP. |

---

## 4. Base de Datos IndexedDB y Modelo Relacional

La aplicación cuenta con una **capa de base de datos transaccional real en el cliente** mediante **IndexedDB** gestionada con **Dexie.js** (`src/database/db.js`):

- **Nombre de la base de datos:** `AquaChilePsicolaboral_DB`
- **Tablas:**
  - `candidatos`: Almacena el perfil del postulante (`id`, `nombre`, `correo`, `cargoPostula`, `familiaCargo`).
  - `solicitudes`: Almacena las evaluaciones (`id`, `candidatoId`, `cargo`, `estado`, `fechaSolicitud`, `responsable`, `fechaEvaluacion`, `resultadoEvaluacion`).
  - `usuarios`: Catálogo de usuarios y perfiles autorizados.
- **Persistencia real:** Si cierras el navegador, abres otra pestaña o recargas la página (`F5`), todos los candidatos y evaluaciones creados permanecen guardados.
- **Visualización en DevTools:** Presiona `F12` en Google Chrome/Edge → Pestaña **Application (Aplicación)** → **Storage** → **IndexedDB** → `AquaChilePsicolaboral_DB` para inspeccionar los registros en tiempo real.
- **Botón Reset BD:** En el pie de página de la aplicación se incluye el botón **"Reset BD"** para restaurar la base de datos a sus valores iniciales si deseas reiniciar una demostración.

### 📐 Modelo Relacional SQL para Backend (`database/schema.sql`)
Para evidenciar el dominio técnico exigido en la presentación de cara a la etapa Full Stack, se incluye el script DDL completo en [`database/schema.sql`](database/schema.sql) con llaves primarias, foráneas, restricciones de integridad referencial y datos de siembra para PostgreSQL/MySQL.

---

## 5. Estructura del Proyecto y Enrutamiento

### Rutas de la Aplicación (`react-router-dom`)

| Ruta | Vista / Página | Componentes Involucrados | Propósito |
|---|---|---|---|
| `/login` | `LoginPage.jsx` | Selector de roles y credenciales | Autenticación simulada por rol. |
| `/` | `ResumenPage.jsx` | `IndicadorCard`, tabla "Requieren atención" | Métricas KPI del proceso y accesos directos. |
| `/candidatos` | `CandidatosPage.jsx` | `CandidatoCard`, `CandidatoFormModal` | Catálogo de postulantes con búsqueda en vivo. |
| `/solicitudes` | `SolicitudesPage.jsx` | `SolicitudesPanel`, `SolicitudFormModal` | Bandeja de solicitudes con filtros y evaluación rápida. |
| `/solicitudes/:id` | `SolicitudDetallePage.jsx`| Stepper de progreso, ficha candidato y dictamen | Ficha de trazabilidad individual y evaluación formal. |
| `*` | `NotFoundPage.jsx` | Alerta y botón de retorno | Gestión amigable de rutas inexistentes (404). |

### Arquitectura de Archivos en `src/`

```
src/
├── main.jsx                         # Punto de entrada Vite con StrictMode
├── App.jsx                          # Configuración de BrowserRouter y rutas
├── setupTests.js                    # Configuración global de Vitest y Jest-DOM
├── index.css / App.css              # Estilos personalizados y utilitarios
├── context/
│   └── PsicolaboralContext.jsx      # Estado global conectado a IndexedDB (candidatos, solicitudes, sesión)
├── database/
│   ├── db.js                        # Base de datos IndexedDB (Dexie.js), tablas y datos semilla
│   └── db.test.js                   # Pruebas de persistencia e inserción en base de datos
├── data/
│   ├── usuarios.js                  # Catálogo de usuarios simulados y función autenticar()
│   └── usuarios.test.js             # Pruebas del módulo de autenticación
├── components/
│   ├── AppLayout.jsx                # Layout con Navbar, Toast de aviso y Footer
│   ├── AppNavbar.jsx                # Barra de navegación responsive con NavLinks activos
│   ├── AppNavbar.test.jsx           # Pruebas de la barra de navegación
│   ├── IndicadorCard.jsx            # Tarjeta KPI accesible reutilizable
│   ├── IndicadorCard.test.jsx       # Pruebas de render y eventos del KPI
│   ├── CandidatoCard.jsx            # Tarjeta visual del postulante
│   ├── CandidatoCard.test.jsx       # Pruebas de pluralización y permisos
│   ├── CandidatoFormModal.jsx       # Modal de registro/edición con validación
│   ├── CandidatoFormModal.test.jsx  # Pruebas de validación de campos obligatorios
│   ├── SolicitudFormModal.jsx       # Modal para crear solicitudes
│   ├── SolicitudFormModal.test.jsx  # Pruebas de autocompletado y creación
│   ├── SolicitudesPanel.jsx         # Tabla interactiva con filtros y modal rápido
│   └── SolicitudesPanel.test.jsx    # Pruebas de filtrado, búsqueda y validación de cierre
├── pages/
│   ├── LoginPage.jsx                # Inicio de sesión con selección de perfil
│   ├── ResumenPage.jsx              # Dashboard principal con métricas y alertas
│   ├── CandidatosPage.jsx           # Catálogo y búsqueda de candidatos
│   ├── SolicitudesPage.jsx          # Bandeja general con sincronización de URL
│   ├── SolicitudDetallePage.jsx     # Ficha de trazabilidad y evaluación psicológica
│   ├── SolicitudDetallePage.test.jsx# Pruebas de la vista de detalle y permisos
│   └── NotFoundPage.jsx             # Vista 404 personalizada
└── tests/
    └── integracionFlujo.test.jsx    # Pruebas de integración del flujo completo AquaChile
```

---

## 6. Contenidos de Clase Aplicados (Clases 1 a 9)

| Clase | Contenido Mínimo Exigido | Dónde se Evidencia en el Proyecto |
|:---:|---|---|
| **Clase 1** | Proyecto React con Vite, estructura comprensible y punto de partida VcM. | Configuración en `vite.config.js`, punto de entrada `main.jsx`, estructura modular en `src/`. |
| **Clase 2** | Uso de Bootstrap 5 para estilos y componentes visuales. | Componentes Bootstrap: badges, cards, modals, alerts, botones `btn-outline-*`, tipografías y tablas. |
| **Clases 3 y 4** | Componentes funcionales, props, datos en arreglos y renderizado con `.map()`. | `IndicadorCard`, `CandidatoCard`, `SolicitudesPanel`; arreglos mapeados con `key` única. |
| **Clase 5** | Maquetación responsive en las vistas principales. | Sistema de grilla (`col-12 col-md-6 col-lg-3`), menú hamburguesa móvil en `AppNavbar`, `table-responsive`. |
| **Clase 6** | `useState`, eventos, filtros, búsquedas y renderizado condicional. | Búsqueda en vivo en candidatos y solicitudes; filtros combinados por estado y familia; render condicional por rol (`puedeGestionarCandidatos`, `puedeEvaluar`). |
| **Clase 7** | Formularios con validación y navegación entre pantallas con React Router. | Rutas declarativas en `App.jsx`, modales `CandidatoFormModal` y `SolicitudFormModal` con validación de obligatoriedad y formato. |
| **Clase 8** | Integración de vistas en un frontend coherente y recorridos funcionales. | Flujo continuo Candidato → Solicitud → Detalle → Indicador; persistencia en base de datos IndexedDB. |
| **Clase 9** | Pruebas del frontend ejecutadas con Vitest y resultados demostrables. | 10 archivos de test y **40 pruebas unitarias y de integración** pasando al 100% con `npm test`. |

---

## 7. Pruebas Automatizadas con Vitest (40 Tests)

Para verificar el cumplimiento del estándar de calidad, se diseñó una batería de **40 pruebas unitarias y de integración** que abarcan todos los requerimientos funcionales:

```bash
npm test
```

### Resumen de Ejecución Comprobada

```
 ✓ src/data/usuarios.test.js (5 tests)
 ✓ src/database/db.test.js (4 tests)
 ✓ src/components/IndicadorCard.test.jsx (5 tests)
 ✓ src/components/CandidatoCard.test.jsx (4 tests)
 ✓ src/components/CandidatoFormModal.test.jsx (4 tests)
 ✓ src/components/SolicitudFormModal.test.jsx (3 tests)
 ✓ src/components/AppNavbar.test.jsx (5 tests)
 ✓ src/pages/SolicitudDetallePage.test.jsx (3 tests)
 ✓ src/components/SolicitudesPanel.test.jsx (5 tests)
 ✓ src/tests/integracionFlujo.test.jsx (2 tests)

 Test Files  10 passed (10)
      Tests  40 passed (40)
   Duration  2.75s
```

### Justificación de Escenarios de Prueba

1. **`usuarios.test.js`:** Comprueba que cada rol posee credenciales válidas, rechaza claves incorrectas y normaliza correos (trim y minúsculas).
2. **`db.test.js`:** Valida la inicialización de IndexedDB, siembra de datos, inserción persistente de candidatos, actualización de solicitudes y reseteo.
3. **`IndicadorCard.test.jsx`:** Valida que el KPI pinte el valor exacto, aplique variantes cromáticas y admita activación táctil y por teclado (Enter/Espacio).
4. **`CandidatoCard.test.jsx`:** Verifica pluralización ("1 solicitud" vs "N solicitudes") y renderizado condicional de botones según permisos del rol.
5. **`SolicitudesPanel.test.jsx`:** Asegura que los filtros por texto, estado y familia operen en conjunto, y comprueba que no se permita finalizar una evaluación sin fecha ni dictamen.
6. **`CandidatoFormModal.test.jsx`:** Bloquea envíos con campos en blanco y valida formato de correo electrónico antes de registrar al postulante.
7. **`SolicitudFormModal.test.jsx`:** Verifica que al seleccionar un candidato se autocompleten su cargo y familia, generando la solicitud en estado `Pendiente`.
8. **`AppNavbar.test.jsx`:** Comprueba la presencia de enlaces React Router, rol del usuario logueado, contador de pendientes y ejecución del logout.
9. **`SolicitudDetallePage.test.jsx`:** Valida la ruta dinámica `/solicitudes/:id`, la vista 404 de respaldo y la edición de la evaluación.
10. **`integracionFlujo.test.jsx`:** Simula el recorrido completo del usuario (registro de candidato → creación de solicitud → actualización en el dashboard).

---

## 8. Roles y Permisos en la Aplicación

| Capacidad | Analista | Evaluador | Jefatura | Administrador |
|---|:---:|:---:|:---:|:---:|
| Ver Dashboard e Indicadores KPI | ✅ | ✅ | ✅ | ✅ |
| Consultar solicitudes y filtros | ✅ | ✅ | ✅ | ✅ |
| Registrar y editar candidatos | ✅ | ❌ | ❌ | ✅ |
| Crear solicitudes de evaluación | ✅ | ❌ | ❌ | ✅ |
| Actualizar estado y dictaminar evaluación | ❌ | ✅ | ❌ | ✅ |

---

## 8. Matriz ERS: Alcance Actual vs. Etapa Full Stack

Para más detalles, consultar el documento [docs/ERS.md](docs/ERS.md).

| Característica | Avance Actual (Evaluación 2 - Frontend) | Etapa Final (Full Stack) |
|---|---|---|
| **Almacenamiento** | `sessionStorage` y memoria volátil (aislado en navegador) | Base de datos relacional (PostgreSQL / MySQL) |
| **Autenticación** | Usuarios predefinidos en frontend | JWT / Cookies seguras emitidas por backend |
| **Reglas de Negocio** | Validadas en React mediante estados y formularios | Validadas en controladores y servicios del servidor |
| **Informes** | Observaciones y dictamen en pantalla | Generación y descarga de informes en PDF |
| **Notificaciones** | Mensajes Toast temporales en pantalla | Correos automáticos enviados por SMTP |

---

## 9. Guion de Presentación y Defensa Individual

Cada integrante del equipo debe estar preparado para explicar y defender cualquier parte del código:

### Distribución Recomendada para la Defensa en Vivo (30 Minutos)

1. **Problema y Alcance (5 min):** Explicar la problemática de AquaChile, el por qué del flujo `Candidato → Solicitud → Evaluación → Indicador`, y el uso de datos simulados en memoria.
2. **Arquitectura y React Router (10 min):** Mostrar en pantalla la navegación entre `/`, `/candidatos`, `/solicitudes` y `/solicitudes/:id`, explicando el uso de `PsicolaboralContext` para compartir el estado.
3. **Componentes, Props y Hooks (8 min):** Mostrar en código cómo `CandidatoCard`, `IndicadorCard` y `SolicitudesPanel` reciben props y usan `.map()`, cómo operan los formularios con validación y cómo se aplica el renderizado condicional según el rol activo.
4. **Ejecución y Justificación de Pruebas Vitest (7 min):** Abrir la terminal, ejecutar `npm test`, mostrar el paso exitoso de las 36 pruebas y explicar qué escenario valida cada suite.
