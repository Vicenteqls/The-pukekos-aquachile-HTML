# 🐟 AquaChile · Gestión de Evaluaciones Psicolaborales (MVP VcM)

> **Equipo The Pukekos** · DSY1104 Desarrollo Full Stack II · Duoc UC Sede Puerto Montt · Vinculación con el Medio 2026
> **Evaluación Parcial N° 2** — Avance frontend React y pruebas unitarias

Aplicación web (frontend) que digitaliza el proceso de **evaluaciones psicolaborales** de AquaChile: registrar candidatos, crear solicitudes de evaluación, hacerles seguimiento por estado y ver indicadores del proceso.

> ⚠️ **Datos 100 % ficticios.** No hay backend ni base de datos todavía (corresponde a la etapa final). Todo vive en memoria del navegador.

---

## 📑 Índice

1. [El problema](#1-el-problema)
2. [La solución](#2-la-solución)
3. [Demo rápida](#3-demo-rápida-cómo-ejecutarlo)
4. [Funcionalidades y requisitos](#4-funcionalidades-implementadas)
5. [Roles y permisos](#5-roles-y-permisos)
6. [Arquitectura del proyecto](#6-arquitectura-del-proyecto)
7. [Contenidos de clase aplicados (Clases 1–9)](#7-contenidos-de-clase-aplicados-clases-19)
8. [Pruebas con Vitest](#8-pruebas-con-vitest)
9. [Datos simulados vs. etapa Full Stack](#9-datos-simulados-vs-etapa-full-stack)
10. [Guion de presentación (30 min)](#10-guion-de-presentación-30-min)
11. [Equipo](#11-equipo)

---

## 1. El problema

AquaChile necesita evaluar psicolaboralmente a quienes postulan a cargos como jefaturas de centros de cultivo, supervisión de calidad o mantención. Hoy el proceso es difícil de seguir porque:

- No hay un registro único de candidatos.
- No se sabe en qué estado está cada evaluación (¿se pidió? ¿se está haciendo? ¿ya hay resultado?).
- Cuesta saber cuántas evaluaciones están pendientes y quién es responsable de cada una.
- La jefatura no tiene indicadores a mano para decidir.

## 2. La solución

Un flujo único y trazable:

```
Candidato  ──►  Solicitud de evaluación  ──►  Seguimiento de estado  ──►  Indicadores
(registro)      (cargo, responsable,          Pendiente → En proceso      (dashboard
                 fecha)                        → Finalizada + resultado    para jefatura)
```

Cada rol ve y puede hacer **solo lo que le corresponde** (analista registra, evaluador evalúa, jefatura consulta).

---

## 3. Demo rápida: cómo ejecutarlo

**Requisitos:** Node.js 18+ y npm.

```bash
git clone https://github.com/<usuario>/The-pukekos-aquachile-HTML.git
cd The-pukekos-aquachile-HTML
npm install
npm run dev          # abre http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo (Vite) |
| `npm run build` | Build de producción en `/dist` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta las pruebas Vitest *(ver [sección 8](#8-pruebas-con-vitest))* |

### 🔑 Usuarios de prueba (ficticios)

En el login hay un botón de **autocompletar** para cada rol.

| Rol | Correo | Clave |
|---|---|---|
| Analista de Reclutamiento | `analista@aquachile.cl` | `analista123` |
| Profesional Evaluador | `evaluador@aquachile.cl` | `evaluador123` |
| Jefatura / Contraparte | `jefatura@aquachile.cl` | `jefatura123` |
| Administrador Académico | `admin@duoc.cl` | `admin123` |

---

## 4. Funcionalidades implementadas

| Req. | Funcionalidad | Dónde está |
|---|---|---|
| **RF01** | Login simulado por rol, sesión en `sessionStorage`, cierre de sesión | `LoginPage.jsx`, `App.jsx`, `data/usuarios.js` |
| **RF02** | Registrar candidato (formulario con validación) | `DashboardPage.jsx` (modal) |
| **RF03** | Editar candidato | `CandidatoCard.jsx` + modal |
| **RF04/05** | Crear solicitud de evaluación asociada a un candidato (cargo y familia se autocompletan) | `DashboardPage.jsx` (modal) |
| **RF06** | Listado de solicitudes con candidato, cargo, responsable y estado | `SolicitudesPanel.jsx` |
| **RF07** | Búsqueda por texto + filtro por estado + filtro por familia de cargo + "limpiar filtros" | `SolicitudesPanel.jsx` |
| **RF08/09** | Actualizar estado, fecha y resultado de la evaluación (no se puede finalizar sin fecha y resultado) | `SolicitudesPanel.jsx` |
| **RF10** | Indicadores: total candidatos, pendientes, en proceso, finalizadas (cada tarjeta es clickeable y lleva a la lista filtrada) | `IndicadorCard.jsx` |
| — | Panel "Requieren atención" ordenado por antigüedad | `DashboardPage.jsx` |
| — | Búsqueda de candidatos por nombre, cargo o familia | `DashboardPage.jsx` |
| — | Avisos de confirmación ("Solicitud #104 creada. Quedó en estado Pendiente.") | `DashboardPage.jsx` |

**Detalles de UX que vale la pena mencionar:**

- Los datos simulados están **indicados en pantalla** ("datos simulados", "Ficticio") para no aparentar que se guarda algo real.
- Estado vacío con mensaje cuando una búsqueda no devuelve resultados.
- Cierre de modales con la tecla `Esc`.
- Tarjetas de indicadores accesibles por teclado (`Enter` / `Espacio`).

---

## 5. Roles y permisos

| Acción | Analista | Evaluador | Jefatura | Admin |
|---|:---:|:---:|:---:|:---:|
| Ver indicadores y solicitudes | ✅ | ✅ | ✅ | ✅ |
| Registrar / editar candidatos | ✅ | ❌ | ❌ | ✅ |
| Crear solicitudes | ✅ | ❌ | ❌ | ✅ |
| Registrar evaluación y cambiar estado | ❌ | ✅ | ❌ | ✅ |

Se implementa con renderizado condicional (`puedeGestionarCandidatos`, `puedeEvaluar`) calculado a partir del rol.

---

## 6. Arquitectura del proyecto

```
src/
├── main.jsx                  # Punto de entrada (Vite + React 18, StrictMode)
├── App.jsx                   # Sesión: login ↔ aplicación. Navbar + footer
├── index.css / App.css       # Estilos propios sobre Bootstrap
├── data/
│   └── usuarios.js           # Usuarios simulados + función autenticar()
├── pages/
│   ├── LoginPage.jsx         # Selección de rol + credenciales
│   └── DashboardPage.jsx     # Estado global del dominio, pestañas y modales
└── components/
    ├── AppNavbar.jsx         # Barra superior con usuario y logout
    ├── IndicadorCard.jsx     # Tarjeta KPI reutilizable
    ├── CandidatoCard.jsx     # Tarjeta de candidato reutilizable
    └── SolicitudesPanel.jsx  # Tabla, filtros y modal de evaluación
```

**Flujo de datos:** `DashboardPage` es dueño del estado (`candidatos`, `solicitudes`) y lo baja por **props** a los componentes hijos; los hijos devuelven eventos hacia arriba con **callbacks** (`onEditar`, `onCrearSolicitud`, `onActualizarEvaluacion`, `onFiltroEstado`).

```
App (usuario) ─► DashboardPage (candidatos, solicitudes, vista, filtros)
                    ├─► IndicadorCard ×4
                    ├─► CandidatoCard ×N      (.map)
                    └─► SolicitudesPanel      (.map, filtros, modal)
```

**Stack:** React 18 · Vite 5 · Bootstrap 5.3 + Bootstrap Icons · ESLint.

---

## 7. Contenidos de clase aplicados (Clases 1–9)

| Clase | Contenido | Evidencia en el proyecto |
|---|---|---|
| 1 | Proyecto React con Vite | `vite.config.js`, `main.jsx`, estructura `src/` |
| 2 | Bootstrap 5 | Cards, navbar, nav-pills, modales, tablas, badges, formularios (`index.html`) |
| 3 y 4 | Componentes, props, arreglos, `.map()` | `CandidatoCard`, `IndicadorCard`; `candidatos.map`, `solicitudesFiltradas.map`, `TABS.map`, `<option>` con `.map` |
| 5 | Responsive | Grilla `col-6 col-lg-3`, `col-md-6 col-xl-3`, `table-responsive`, `d-none d-sm-block`, `flex-md-row` |
| 6 | `useState`, eventos, filtros, condicionales | `useState` en todas las vistas; `onChange` en buscadores; `filter()` combinado; `{cond && ...}` y `? :` |
| 7 | Formularios validados + **React Router** | Validación ✅ en 3 formularios · **Router ⚠️ pendiente (ver abajo)** |
| 8 | Integración coherente | Candidato → "Nueva solicitud" → lista filtrada → evaluación → indicadores se actualizan |
| 9 | **Vitest** | **⚠️ Pendiente (ver [sección 8](#8-pruebas-con-vitest))** |

### Validaciones implementadas

| Formulario | Regla |
|---|---|
| Login | Credenciales deben coincidir con el rol elegido; mensaje de error |
| Candidato | Nombre, correo, teléfono y cargo obligatorios |
| Solicitud | Candidato, cargo y fecha obligatorios |
| Evaluación | Para pasar a **Finalizada** se exigen fecha y resultado |

### 🚧 Navegación

Hoy las vistas (Resumen / Candidatos / Solicitudes) cambian con `useState('vista')`. **Pendiente migrar a React Router** (`react-router-dom`) con rutas como:

| Ruta | Vista |
|---|---|
| `/login` | Login |
| `/` | Resumen |
| `/candidatos` | Candidatos |
| `/solicitudes?estado=Pendiente` | Solicitudes filtradas |
| `/solicitudes/:id` | Detalle / evaluación |

---

## 8. Pruebas con Vitest

> 🚧 **Estado:** configuración y casos por completar antes de la entrega.

### Instalación

```bash
npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

`vite.config.js`:

```js
test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' }
```

`src/setupTests.js`: `import '@testing-library/jest-dom'`
`package.json`: `"test": "vitest run"`, `"test:watch": "vitest"`, `"coverage": "vitest run --coverage"`

### Escenarios propuestos (y por qué)

| # | Archivo | Qué comprueba | Por qué importa para VcM |
|---|---|---|---|
| 1 | `data/usuarios.test.js` | `autenticar` acepta credenciales válidas, rechaza clave o rol incorrecto, ignora mayúsculas/espacios en el correo | Cada rol accede solo a lo suyo |
| 2 | `IndicadorCard.test.jsx` | Muestra título y valor; llama `onClick` al hacer clic; sin `onClick` no es botón | Indicadores confiables y navegables |
| 3 | `CandidatoCard.test.jsx` | Pluraliza "1 solicitud / 2 solicitudes"; oculta botones si `puedeGestionarCandidatos=false` | Permisos por rol |
| 4 | `SolicitudesPanel.test.jsx` | Filtra por estado, por texto y por familia; muestra "No hay solicitudes" y "Limpiar filtros" | Seguimiento del proceso |
| 5 | `SolicitudesPanel.test.jsx` | No permite **Finalizada** sin fecha/resultado y muestra el error | Trazabilidad e integridad de datos |
| 6 | `DashboardPage.test.jsx` | Crear solicitud: queda **Pendiente**, aparece en la lista y sube el contador del indicador | Flujo candidato → solicitud → indicador |

> 💡 Tip: para probar lógica sin render, conviene extraer los `filter` a `src/utils/filtros.js` (funciones puras) y testearlas directamente.

### Resultados

```text
(pegar aquí la salida de `npm test` y, si se usa, la tabla de cobertura)
```

---

## 9. Datos simulados vs. etapa Full Stack

| Hoy (Evaluación 2) | Siguiente etapa |
|---|---|
| Datos iniciales en arreglos dentro de `DashboardPage.jsx` | Base de datos relacional |
| Estado en memoria: **al recargar se reinician** los datos | Persistencia real vía API |
| Login simulado con usuarios fijos en el frontend | Autenticación y autorización en backend (hash, JWT/sesión) |
| IDs generados en el cliente (`Date.now()`, `max+1`) | IDs generados por la BD |
| Roles controlados solo en la interfaz | Roles validados en el servidor |
| Sin envío de correos / notificaciones | Notificaciones al evaluador |
| Sin exportación de informes | Reportes descargables |

La sesión sí se mantiene al refrescar (`sessionStorage`), pero **los candidatos y solicitudes creados no**. Es una limitación conocida del MVP, no un error.

---

## 10. Guion de presentación (30 min)

> Cada integrante debe poder explicar **cualquier** parte del código: la nota de la presentación es individual (60 %).

| Min | Bloque | Qué mostrar / decir |
|---|---|---|
| 0–3 | **Problema y alcance** | Problema de AquaChile (sección 1), qué resolvemos hoy y qué queda para Full Stack |
| 3–6 | **Arquitectura** | Árbol de `src/`, quién tiene el estado, cómo bajan las props y suben los eventos |
| 6–16 | **Demo en vivo** | Ver recorrido abajo |
| 16–23 | **Código** | `.map()`, props, `useState`, condicionales, validaciones, Bootstrap responsive (ver tabla) |
| 23–28 | **Pruebas Vitest** | Ejecutar `npm test`, explicar 2–3 escenarios y qué pasa si falla uno |
| 28–30 | **Cierre y preguntas** | Datos simulados vs. pendientes, próximos pasos |

### Recorrido de la demo (10 min)

1. **Login como Analista** → mostrar que otros roles tienen otras credenciales.
2. **Resumen:** indicadores + "Requieren atención".
3. **Candidatos:** buscar "calidad" → editar un candidato.
4. **Registrar candidato:** probar enviarlo vacío (error de validación) y luego completo → aviso verde.
5. **Nueva solicitud** desde la tarjeta del candidato → cargo y familia se autocompletan → queda *Pendiente*.
6. **Solicitudes:** filtrar por estado y familia, buscar por evaluador, limpiar filtros.
7. **Cerrar sesión → entrar como Evaluador:** ya no puede crear candidatos pero sí evaluar.
8. **Evaluar:** intentar **Finalizada** sin resultado (error) → completar → el **indicador cambia**.
9. **Entrar como Jefatura:** solo consulta. Redimensionar la ventana para mostrar lo responsive.

### Qué mostrar en el código

| Tema | Archivo y línea de referencia |
|---|---|
| Props y reutilización | `CandidatoCard.jsx`, `IndicadorCard.jsx` (prop `variante` con valor por defecto) |
| `.map()` con `key` | `DashboardPage.jsx` → `candidatosFiltrados.map`; `SolicitudesPanel.jsx` → `solicitudesFiltradas.map` |
| `useState` y eventos | `DashboardPage.jsx` (`busquedaCand`, `vista`, `formCandidato`) |
| Filtro combinado | `SolicitudesPanel.jsx` → `solicitudesFiltradas` |
| Renderizado condicional | `puedeGestionarCandidatos &&`, estado vacío, `aviso &&` |
| Validación | `guardarCandidato`, `guardarSolicitud`, `guardarEvaluacion` |
| Responsive | Clases `col-*`, `table-responsive`, `flex-md-row` |

### Preguntas probables del docente

- *¿Por qué el estado está en `DashboardPage` y no en cada componente?* → Varios hijos necesitan los mismos datos (indicadores, listas, filtros); se "levanta el estado" al ancestro común.
- *¿Para qué sirve `key` en un `.map()`?* → Que React identifique cada elemento al re-renderizar.
- *¿Qué es simulado?* → Todo lo de la sección 9.
- *¿Qué prueba este test y qué pasaría si falla?* → Ver tabla de la sección 8.

---

## 11. Equipo

| Integrante | Rol en el proyecto | GitHub |
|---|---|---|
| _Nombre 1_ | _p. ej. Login, roles y datos_ | `@usuario1` |
| _Nombre 2_ | _p. ej. Candidatos y solicitudes_ | `@usuario2` |
| _Nombre 3_ | _p. ej. Indicadores, estilos y pruebas_ | `@usuario3` |
