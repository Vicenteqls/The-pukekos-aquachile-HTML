# Guion de presentación — AquaChile MVP Full Stack

## 1. Objetivo de la presentación

La presentación tiene como finalidad demostrar que el equipo desarrolló un MVP funcional para AquaChile, integrando frontend, backend, persistencia de datos, autenticación y trazabilidad del proceso de contratación y evaluación psicolaboral. La exposición debe ser técnica, clara y orientada a la solución real del problema de reclutamiento y selección.

## 2. Estructura sugerida de la presentación (15 minutos)

### 2.1 Apertura (1–2 minutos)

- Presentarse y explicar el problema que enfrenta AquaChile.
- Señalar que el caso central es la gestión de postulaciones, ofertas laborales y evaluaciones psicolaborales.
- Explicar que la solución desarrollada integra frontend, backend y base de datos en un flujo completo.

Ejemplo de introducción:

> "El desafío de AquaChile consiste en centralizar y ordenar el proceso de reclutamiento y selección, especialmente en cargos estratégicos donde la evaluación psicolaboral es determinante. Nuestro proyecto propone un sistema que permite gestionar candidaturas, ofertas, solicitudes de evaluación y resultados con trazabilidad, seguridad y mejor visibilidad para la toma de decisiones."

### 2.2 Problemática y contexto del negocio (2 minutos)

- Describir la dispersión de información.
- Explicar la falta de trazabilidad en los estados de evaluación.
- Mostrar cómo la gestión manual afecta tiempos, decisiones y calidad del proceso.
- Relacionar con la necesidad de contar con indicadores y roles diferenciados.

### 2.3 Arquitectura del sistema (3 minutos)

- Explicar la arquitectura general:
  - Frontend React
  - Backend monolítico
  - Base de datos relacional
  - Seguridad con JWT
  - Documentación con Swagger/OpenAPI
- Mostrar el flujo principal:
  - login
  - listado de ofertas
  - postulación
  - creación de solicitud
  - evaluación psicolaboral
  - dashboard

### 2.4 Demostración funcional (5–6 minutos)

Mostrar la navegación en la app:

1. Login con diferentes perfiles.
2. Dashboard con indicadores.
3. Registro de candidatos.
4. Creación de solicitudes.
5. Cambio de estado y registro de dictamen.
6. Consulta de detalle de evaluación.
7. Filtrado y búsquedas.

Se recomienda mantener el flujo lógico y centrarse en la historia de usuario:

- analista crea candidato
- analista crea solicitud
- evaluador procesa la evaluación
- jefatura revisa dashboard con indicadores

### 2.5 Seguridad y backend (2 minutos)

- Explicar la protección de endpoints.
- Señalar la diferencia entre frontend y backend en permisos.
- Describir JWT y restricciones por rol.
- Mencionar que el backend protege actividades internas y que la UI no reemplaza la autorización real.

### 2.6 Calidad, pruebas e integración (1–2 minutos)

- Mencionar la existencia de pruebas técnicas y de flujo.
- Explicar que se validó:
  - login/autorización
  - estados de evaluación
  - registro de servicios
  - integración de componentes
- Indicar que el sistema fue construido para ser mantenible y documentado.

## 3. Ronda de preguntas abiertas (5 minutos)

El docente evaluará comprensión técnica y aportes individuales. Preparar respuestas para:

### Preguntas típicas

- ¿Qué parte del sistema fue más compleja y por qué?
- ¿Cómo se manejan los permisos por rol?
- ¿Qué ocurre si un usuario intenta finalizar una evaluación sin resultado?
- ¿Por qué es importante separar frontend/backend?
- ¿Cómo se resuelve la persistencia de candidatos y evaluaciones?
- ¿Qué diferencias hay entre un MVP académico y un sistema productivo real?
- ¿Qué decisiones fueron clave para la integración?
- ¿Cómo se documentó la API y qué beneficios tiene?

## 4. Respuestas recomendadas para defender la solución

### 4.1 ¿Qué problema resuelve tu proyecto?

"Resuelve la falta de trazabilidad, centralización y control del proceso de reclutamiento con evaluación psicolaboral en AquaChile. El sistema organiza el flujo completo desde el ingreso del candidato hasta la evaluación final, reduciendo errores manuales y mejorando la visibilidad para analistas y jefaturas."

### 4.2 ¿Qué fue lo más importante de la implementación?

"La combinación de reglas de negocio, persistencia y seguridad. No bastaba con una interfaz bonita; era necesario asegurar la integridad del proceso y proteger las funciones administrativas con permisos reales."

### 4.3 ¿Cómo manejan usuarios y permisos?

"Diferenciamos roles como analista, evaluador, jefatura y administrador, y validamos su acceso tanto en frontend como en backend. Esto evita que una funcionalidad sea solo visual y que realmente exista una restricción técnica."

### 4.4 ¿Qué impacto tiene la solución?

"Permite acelerar la gestión, reducir la pérdida de información, mejorar la trazabilidad y apoyar la toma de decisiones con indicadores y estados definidos."

## 5. Mensajes clave para cerrar la presentación

- El sistema está orientado a un caso real de negocio.
- La solución integra negocio, datos y experiencia de usuario.
- La aplicación demuestra un flujo completo y documentado.
- La plataforma está lista para continuar con una etapa backend real y despliegue productivo.

## 6. Recomendación para la demo

Antes de iniciar la presentación:

- abrir login
- dejar sesión preparada con un perfil de analista
- tener listos el dashboard y la vista de detalle de una solicitud
- verificar que los filtros y estados funcionen
- preparar una respuesta breve para explicar el flujo de negocio

## 7. Cierre final sugerido

> "Nuestra solución no solo entrega una interfaz funcional: también materializa un proceso completo de reclutamiento y evaluación psicolaboral, con seguridad, trazabilidad y documentación. El resultado es una base sólida para continuar con la etapa Full Stack final del caso AquaChile."
