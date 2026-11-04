# Especificación de Requisitos de Software (ERS) — Avance MVP Frontend (30%)

> **Proyecto:** MVP Web para la Gestión de Evaluaciones Psicolaborales  
> **Contraparte:** AquaChile  
> **Asignatura:** DSY1104 Desarrollo Full Stack II  
> **Institución:** Duoc UC Sede Puerto Montt — Vinculación con el Medio (VcM) 2026  
> **Equipo:** The Pukekos  

---

## 1. Introducción y Propósito

El presente documento formaliza los requisitos funcionales (RF) y no funcionales (RNF) correspondientes a la **Evaluación Parcial N° 2**, cuyo objetivo es digitalizar y ordenar el flujo de **evaluaciones psicolaborales** de postulantes en AquaChile (cargos estratégicos como jefaturas de centro de cultivo, supervisores de calidad, técnicos de mantención y logística).

En este avance de frontend (React + Bootstrap 5 + React Router + Vitest), las operaciones se gestionan con **Base de Datos IndexedDB (`AquaChilePsicolaboral_DB`)** en el cliente y respaldo en sesión, garantizando la persistencia entre recargas, consistencia de navegación, validaciones y trazabilidad exigidas en las clases 1 a 9.

---

## 2. Correspondencia con la Problemática Real de AquaChile

| Problemática Identificada en AquaChile | Solución Implementada en el Frontend | Componentes / Vistas Responsables |
|---|---|---|
| **Dispersión de antecedentes:** Candidatos registrados en planillas aisladas sin formato unificado. | Registro centralizado con formulario validado y persistencia en base de datos. | `CandidatosPage.jsx`, `CandidatoCard.jsx`, `CandidatoFormModal.jsx` |
| **Pérdida de trazabilidad de estados:** Desconocimiento de si una evaluación fue solicitada, está en curso o concluida. | Flujo de tres estados bien definidos (`Pendiente` → `En proceso` → `Finalizada`), con stepper visual de progreso. | `SolicitudesPage.jsx`, `SolicitudesPanel.jsx`, `SolicitudDetallePage.jsx` |
| **Falta de visibilidad gerencial:** Dificultad para saber la carga de trabajo y tiempos de respuesta. | Dashboard interactivo con 4 tarjetas KPI clickeables y panel de solicitudes prioritarias ("Requieren atención"). | `ResumenPage.jsx`, `IndicadorCard.jsx` |
| **Confusión de roles en el proceso:** Analistas, psicólogos y jefaturas realizando tareas sin perfilamiento. | Perfiles diferenciados con permisos específicos (`puedeGestionarCandidatos`, `puedeEvaluar`) y login individual. | `LoginPage.jsx`, `PsicolaboralContext.jsx`, `AppNavbar.jsx` |
| **Riesgo de informes incompletos:** Cierre de procesos sin conclusiones psicológicas formales. | Regla de negocio estricta: No se permite estado `Finalizada` sin fecha de evaluación y dictamen de idoneidad. | `SolicitudesPanel.jsx`, `SolicitudDetallePage.jsx` |

---

## 3. Matriz de Requisitos Funcionales (RF)

| ID | Nombre del Requisito | Alcance en este MVP (Clases 1–9) | Estado | Pruebas Asociadas (Vitest) |
|:---:|---|---|:---:|---|
| **RF01** | Autenticación y Perfilamiento | Inicio de sesión simulado para 4 roles (Analista, Evaluador, Jefatura, Administrador). Almacenamiento en `sessionStorage` y cierre de sesión. | **Implementado** | `usuarios.test.js`, `AppNavbar.test.jsx` |
| **RF02** | Registro de Candidato | Formulario modal con validación de obligatoriedad (nombre, email, fono, cargo) y formato de correo, guardado en tabla `candidatos`. | **Implementado** | `CandidatoFormModal.test.jsx`, `integracionFlujo.test.jsx` |
| **RF03** | Edición y Consulta de Candidatos | Visualización en tarjetas responsivas, búsqueda en vivo por texto y edición en modal reutilizable con actualización en base de datos. | **Implementado** | `CandidatoCard.test.jsx`, `CandidatosPage.jsx` |
| **RF04** | Creación de Solicitud de Evaluación | Formulario modal para asociar candidato a un cargo, asignando fecha y evaluador responsable, guardado en tabla `solicitudes`. | **Implementado** | `SolicitudFormModal.test.jsx`, `integracionFlujo.test.jsx` |
| **RF05** | Autocompletado de Cargo y Familia | Al seleccionar un postulante en la solicitud, se cargan automáticamente sus datos de cargo y área. | **Implementado** | `SolicitudFormModal.test.jsx` |
| **RF06** | Bandeja de Solicitudes y Trazabilidad | Tabla con datos de candidato, cargo, fecha, responsable, badge de estado y resultado resumido. | **Implementado** | `SolicitudesPanel.test.jsx`, `SolicitudesPage.jsx` |
| **RF07** | Búsqueda y Filtros Múltiples | Filtro por estado (botones pill), selector por familia de cargo y campo de búsqueda libre con "Limpiar filtros". | **Implementado** | `SolicitudesPanel.test.jsx` |
| **RF08** | Actualización de Estado de Evaluación | Transición controlada entre `Pendiente`, `En proceso` y `Finalizada` persistida en base de datos. | **Implementado** | `SolicitudesPanel.test.jsx`, `SolicitudDetallePage.test.jsx`, `db.test.js` |
| **RF09** | Registro de Dictamen Psicolaboral | Registro de fecha de evaluación, resultado (`Recomendable`, `Recomendable con observaciones`, `No recomendable`) y observaciones cualitativas. Validación obligatoria para finalizar. | **Implementado** | `SolicitudesPanel.test.jsx`, `SolicitudDetallePage.test.jsx` |
| **RF10** | Visualización de Indicadores KPI | Tarjetas cuantitativas en el resumen (`Total Candidatos`, `Pendientes`, `En Proceso`, `Finalizadas`) que filtran la tabla al hacer clic. | **Implementado** | `IndicadorCard.test.jsx`, `integracionFlujo.test.jsx` |

---

## 4. Requisitos No Funcionales (RNF)

1. **RNF01 — Responsividad (Clase 2 y 5):** Diseño adaptativo mediante Bootstrap 5 (rejilla `col-12 col-md-6 col-lg-3`, tablas con `table-responsive`, menú colapsable para dispositivos móviles).
2. **RNF02 — Usabilidad y Feedback (Clase 8):** Mensajes explícitos al usuario informando operaciones realizadas; alertas de validación descriptivas; toast de éxito al guardar.
3. **RNF03 — Navegación SPA (Clase 7):** Enrutamiento declarativo mediante `react-router-dom` con rutas `/`, `/candidatos`, `/solicitudes`, `/solicitudes/:id` y redirección en `/login`. Enlaces activos resaltados visualmente.
4. **RNF04 — Mantenibilidad y Modularidad (Clases 3 y 4):** Separación en componentes reutilizables (`IndicadorCard`, `CandidatoCard`, `SolicitudesPanel`, `AppNavbar`, modales) desacoplados mediante props y Context API.
5. **RNF05 — Calidad y Verificabilidad (Clase 9):** Cobertura de pruebas unitarias y de integración automatizadas con **Vitest + React Testing Library** (40 pruebas ejecutables con `npm test`).
6. **RNF06 — Persistencia de Base de Datos:** Base de datos transaccional en cliente con IndexedDB (`AquaChilePsicolaboral_DB`) y modelo relacional DDL en `database/schema.sql`.

---

## 5. Alcance Implementado vs. Funcionalidades Pendientes (Etapa Full Stack Final)

| Aspecto | Implementado en esta Evaluación (Frontend MVP) | Pendiente para la Etapa Final (Full Stack) |
|---|---|---|
| **Persistencia de Datos** | Base de datos real en cliente **IndexedDB (Dexie.js)** con tablas `candidatos`, `solicitudes` y `usuarios`, más script DDL en `database/schema.sql`. | Base de datos relacional en servidor (PostgreSQL / MySQL) hosteada en nube o contenedor Docker. |
| **Lógica de Negocio** | Lógica de validación, filtros y permisos encapsulada en cliente (`PsicolaboralContext.jsx`). | API RESTful monolítica / microservicios (Node.js/Express, Spring Boot o Django) con validación en servidor. |
| **Autenticación** | Credenciales simuladas predefinidas en `data/usuarios.js` con autocompletar. | Autenticación robusta con hash de contraseñas (`bcrypt`), JWT (JSON Web Tokens) o sesiones seguras HTTP-only. |
| **Notificaciones** | Avisos visuales en pantalla (Toasts/Alerts). | Notificaciones por correo electrónico al psicólogo cuando se le asigna una nueva evaluación. |
| **Documentación Adjunta** | Visualización de observaciones en texto. | Subida y descarga de informes psicolaborales completos en formato PDF. |
| **Auditoría** | Trazabilidad por estados visible en interfaz. | Log de auditoría en base de datos con marcas de tiempo y usuario responsable inmutable. |
