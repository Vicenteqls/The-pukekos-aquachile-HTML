# Documentación de APIs e Integración — AquaChile

## 1. Propósito

Este documento describe la arquitectura de integración del MVP de AquaChile, enfocada en la comunicación entre frontend React, backend monolítico y base de datos relacional. Su objetivo es demostrar cómo se conectan los distintos componentes para cumplir con la gestión de candidatos, postulaciones, evaluaciones psicolaborales, seguridad y evidencia operativa.

## 2. Arquitectura general

```text
+-------------------+        HTTP/JSON        +---------------------+
|                   | ----------------------> |                     |
| Frontend React    |                         | Backend monolítico  |
| (Bootstrap + RRD) | <---------------------- | (Node.js / Spring)  |
|                   |                         |                     |
+-------------------+                         +----------+----------+
                                                          |
                                                          v
                                              +-------------------+
                                              | Base de datos     |
                                              | PostgreSQL/MySQL  |
                                              |                    |
                                              +-------------------+
```

## 3. Componentes del sistema

### Frontend

- React con Vite
- React Router para navegación
- Bootstrap 5 para diseño responsive
- Context API para administración de estado
- IndexedDB para persistencia de demostración en navegador

### Backend

- API REST con endpoints para autenticación, candidatos, solicitudes y dashboard
- Validaciones de negocio y permisos
- JWT para sesiones internas
- Swagger/OpenAPI para documentación

### Base de datos

- PostgreSQL o MySQL recomendados
- Tablas para usuarios, roles, candidatos, ofertas, postulaciones, evaluaciones y estados

## 4. Modelo de datos sugerido

```sql
usuarios (
  id, rol_id, nombre, correo, clave_hash, activo
)

roles (
  id, nombre, descripcion
)

familias_cargo (
  id, nombre, descripcion
)

candidatos (
  id, nombre, correo, telefono, cargo_postula, familia_cargo_id
)

solicitudes_evaluacion (
  id, candidato_id, cargo, familia_cargo_id, fecha_solicitud,
  estado, responsable_evaluador, fecha_evaluacion,
  resultado_evaluacion, observaciones_psicologicas
)
```

## 5. Flujo funcional

### 5.1 Login

1. El usuario ingresa correo y contraseña.
2. El frontend envía una petición de autenticación al backend.
3. El backend valida credenciales y genera un JWT.
4. El frontend guarda el token y lo envía en cada petición protegida.

### 5.2 Registro de candidato

1. El analista completa el formulario.
2. El frontend envía POST /candidatos.
3. El backend valida campos obligatorios.
4. El registro se persiste en la base de datos.
5. La interfaz actualiza la lista del cliente.

### 5.3 Solicitud de evaluación

1. Se selecciona un candidato.
2. Se crea una solicitud asociada a un cargo, responsable y fecha.
3. El backend guarda el estado inicial en "Pendiente".
4. El evaluador actualiza el estado y registra dictamen.

### 5.4 Dashboard y trazabilidad

1. El backend calcula KPIs.
2. El frontend consume la información para mostrar:
   - total candidatos
   - pendientes
   - en proceso
   - finalizadas
   - "requieren atención"

## 6. Integración frontend-backend

### 6.1 Peticiones HTTP

El frontend debe consumir la API con fetch o axios.

Ejemplo:

```js
const response = await fetch('/api/v1/candidatos', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  },
  body: JSON.stringify(datosCandidato)
})
```

### 6.2 Manejo de errores

Se recomienda:

- validar errores 400, 401, 403, 404 y 500
- mostrar mensajes específicos en interfaz
- evitar fallos silenciosos
- registrar errores en logs del servidor

## 7. Autenticación y permisos

### 7.1 JWT

El backend debe generar un token con claims como:

```json
{
  "sub": "analista@aquachile.cl",
  "rol": "Analista de Reclutamiento",
  "exp": 1760000000
}
```

### 7.2 Protección de endpoints

- rutas públicas: login, registro y oferta pública
- rutas internas: candidatos, postulaciones, evaluaciones, dashboard
- control por roles para evitar acceso no autorizado

## 8. Almacenamiento de CV y archivos

Se recomienda:

- almacenamiento persistente y privado
- buckets o carpetas identificadas por postulante y oferta
- nombres ficticios para demostración
- validación de tipo y tamaño de archivo
- control de acceso por autenticación y permisos

## 9. Integración de IA

El sistema puede incluir un apoyo de IA para:

- resumen de CV
- sugerencias de preguntas para entrevista
- puntaje orientativo de adecuación al cargo

Requisitos:

- no reemplazar la decisión humana
- mostrar limitações del modelo
- no enviar datos reales ni sensibles a terceros
- dejar revisión final obligatoria por personal

## 10. Variables de entorno

Ejemplo `.env` del backend:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=aquachile_psicolaboral
DB_USER=app_user
DB_PASSWORD=secret
JWT_SECRET=clave_secreta_local
JWT_EXPIRATION=3600
API_BASE_URL=http://localhost:8080/api/v1
```

## 11. Despliegue

Se recomienda:

- backend: Render, Railway, Fly.io, AWS o similar
- base de datos: PostgreSQL/MySQL gestionada
- frontend: Vercel, Netlify o hosting estático

## 12. Seguridad y decisiones relevantes

- no compartir credenciales reales ni claves privadas en repositorios
- usar variables de entorno
- proteger endpoints críticos con roles
- mantener trazabilidad de acciones y estados
- guardar información de prueba ficticia

## 13. Evidencia de integración esperada

Durante la entrega, se debe demostrar:

- flujo completo frontend → backend → base de datos
- login con JWT
- creación de candidato y solicitudes
- actualización de estados y dictamen
- consulta de dashboard
- evidencia funcional de pruebas

## 14. Cierre

La integración completa entre frontend, backend y base de datos constituye el cierre del caso AquaChile y permite validar que la solución no solo funciona visualmente, sino que además cumple con principios de persistencia, seguridad, trazabilidad y escalabilidad para entornos reales.
