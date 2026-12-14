# Manual de usuario — AquaChile

## 1. Objetivo

Este manual describe la operación del MVP de gestión de evaluaciones psicolaborales para AquaChile, orientado a la administración interna de candidatos, solicitudes de evaluación y seguimiento de estados. Su propósito es permitir a analistas, evaluadores, jefaturas y administradores operar la plataforma de manera segura y consistente.

## 2. Alcance del sistema

La aplicación permite:

- Registrar candidatos y mantener sus datos básicos.
- Crear solicitudes de evaluación asociadas a un cargo y evaluador.
- Consultar el estado de la evaluación: Pendiente, En proceso y Finalizada.
- Registrar dictamen, observaciones y fecha de evaluación.
- Revisar indicadores del proceso en un dashboard gerencial.
- Gestionar permisos por rol.

## 3. Acceso al sistema

### 3.1 Login

La pantalla de inicio solicita:

- Rol
- Correo institucional
- Contraseña

Usuarios de demostración:

| Rol | Correo | Contraseña |
|---|---|---|
| Analista de Reclutamiento | analista@aquachile.cl | analista123 |
| Profesional Evaluador | evaluador@aquachile.cl | evaluador123 |
| Jefatura / Contraparte | jefatura@aquachile.cl | jefatura123 |
| Administrador Académico | admin@duoc.cl | admin123 |

### 3.2 Cierre de sesión

En la barra superior, el usuario puede cerrar la sesión desde el botón "Cerrar sesión". La sesión queda protegida por el estado del contexto de la aplicación y la sesión del navegador.

## 4. Roles y permisos

| Rol | Funciones principales |
|---|---|
| Analista de Reclutamiento | Registrar candidatos, crear solicitudes, consultar dashboard. |
| Profesional Evaluador | Gestionar evaluaciones, cambiar estado, registrar dictamen. |
| Jefatura / Contraparte | Consultar estado de evaluaciones e indicadores. |
| Administrador Académico | Acceso total al sistema y supervisión. |

## 5. Flujo principal de uso

### 5.1 Registrar candidato

1. Ingresar con sesión de analista o administrador.
2. Ir a la sección "Candidatos".
3. Presionar "Registrar nuevo candidato".
4. Completar campos obligatorios:
   - Nombre
   - Correo
   - Teléfono
   - Cargo al que postula
   - Familia del cargo
5. Guardar la información.

Resultado esperado:
- El candidato queda registrado y visible en la lista.
- Se almacena en la base de datos local del navegador y persiste entre recargas.

### 5.2 Crear solicitud de evaluación

1. Desde el dashboard o la sección de solicitudes, presionar "Crear solicitud".
2. Seleccionar al candidato.
3. Completar cargo, familia, fecha de solicitud y evaluador responsable.
4. Guardar.

Resultado esperado:
- La solicitud queda en estado "Pendiente".
- Se asocia a una ficha de evaluación y una trazabilidad de proceso.

### 5.3 Seguimiento de evaluación

Desde la vista de detalle de la solicitud se puede:

- Revisar la ficha del postulante.
- Consultar responsable, cargo y familia.
- Visualizar el stepper del proceso.
- Actualizar estado: Pendiente, En proceso o Finalizada.
- Registrar fecha de evaluación, resultado y observaciones.

Cuando la solicitud se marca como "Finalizada", el sistema exige:

- Fecha de evaluación
- Resultado de dictamen

Esto evita cerrar procesos sin evidencia formal.

### 5.4 Dashboard y análisis gerencial

La pantalla principal presenta indicadores clave:

- Total de candidatos
- Solicitudes pendientes
- Solicitudes en proceso
- Evaluaciones finalizadas

Además, se muestra una tabla de "Requieren atención" con las evaluaciones abiertas ordenadas por antigüedad.

## 6. Pantallas principales

### 6.1 Resumen

Muestra el panorama general de la operación y permite acceso rápido a:

- candidatos
- evaluaciones
- indicadores de gestión

### 6.2 Candidatos

Lista a los postulantes con filtro por texto y acciones de edición.

### 6.3 Solicitudes

Permite:

- Filtrar por estado
- Filtrar por familia del cargo
- Buscar por texto libre
- Revisar detalle individual

### 6.4 Detalle de solicitud

Incluye:

- ficha del postulante
- cargo asociado
- responsable de la evaluación
- lineamiento de trazabilidad
- formulario de dictamen

## 7. Reglas de negocio relevantes

- No se puede finalizar una evaluación sin fecha y resultado.
- Solo usuarios con permisos de evaluación pueden cambiar estados de forma sofisticada.
- La visualización de indicadores se basa en los registros persistidos en la base de datos local.
- El reset de base de datos puede hacerse desde el pie de página para restaurar la data inicial de prueba.

## 8. Consideraciones para demostración

Para la presentación, se recomienda:

- iniciar sesión con un rol de analista para registrar candidato y crear solicitud;
- cambiar a perfil de evaluador para cerrar el caso;
- revisar el dashboard de resumen y la vista de trazabilidad;
- explicar la diferencia entre registro de origen, gestión y dictamen.

## 9. Capturas esperadas para la entrega

Se recomienda documentar la entrega con capturas de pantalla de:

1. Login y selección de rol.
2. Registro de candidato.
3. Crear solicitud de evaluación.
4. Resumen con KPIs.
5. Filtro y listado de solicitudes.
6. Detalle de solicitud con stepper y dictamen.

## 10. Cierre

Este manual permite una demostración funcional del flujo completo de reclutamiento y evaluación psicolaboral, y sirve como referencia de uso para la empresa AquaChile y para la evaluación académica del proyecto.
