# Documentación de APIs — AquaChile

## 1. Objetivo

Este documento presenta la propuesta de API REST del sistema AquaChile para la gestión de postulantes, ofertas, solicitudes de evaluación y dictámenes psicolaborales. La información está alineada con la lógica funcional implementada en el frontend y con la arquitectura exigida para la etapa final Full Stack.

## 2. Enfoque de la API

La API debe cumplir con estos principios:

- RESTful
- versionado de rutas
- uso de códigos HTTP claros
- validación de entrada en servidor
- conteo de errores y mensajes amigables
- autenticación con JWT
- protección por roles

## 3. Base URL propuesta

```text
https://api.aquachile.cl/api/v1
```

En entornos locales o de demostración:

```text
http://localhost:8080/api/v1
```

## 4. Criterios de seguridad

- JWT en cabecera Authorization: Bearer {token}
- Roles protegidos por middleware o filters
- Validación de permisos por endpoint
- Cifrado de contraseñas con bcrypt o equivalente
- Evitar exposición de datos sensibles en respuestas

## 5. Modelo de datos principal

Las entidades principales del dominio son:

- Usuario
- Rol
- Candidato
- Oferta laboral
- Postulación
- Solicitud de evaluación
- Dictamen / evaluación psicolaboral

## 6. Endpoints propuestos

### 6.1 Autenticación

#### POST /auth/login

Inicia sesión con credenciales internas.

Request body:

```json
{
  "correo": "analista@aquachile.cl",
  "clave": "analista123"
}
```

Response 200:

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "usuario": {
    "id": 1,
    "nombre": "Camila Rojas",
    "rol": "Analista de Reclutamiento"
  }
}
```

#### POST /auth/logout

Cierra la sesión del usuario autenticado.

#### GET /auth/me

Devuelve el perfil del usuario autenticado.

### 6.2 Usuarios

#### GET /usuarios

Lista los usuarios con sus roles.

#### GET /usuarios/{id}

Detalle de usuario.

### 6.3 Candidatos

#### GET /candidatos

Devuelve la lista de candidatos.

#### GET /candidatos/{id}

Detalle del candidato.

#### POST /candidatos

Crea un nuevo candidato.

Request body:

```json
{
  "nombre": "Lorena Paredes",
  "correo": "lorena.paredes@aquachile.cl",
  "telefono": "+56 9 5544 3322",
  "cargoPostula": "Jefa de Planta Procesos",
  "familiaCargo": "Planta de Procesos"
}
```

#### PUT /candidatos/{id}

Actualiza los datos de un candidato.

#### DELETE /candidatos/{id}

Elimina un candidato, siempre que no exista una evaluación asociada.

### 6.4 Ofertas laborales

#### GET /ofertas

Lista ofertas publicadas y activas.

#### GET /ofertas/{id}

Detalle de oferta.

#### POST /ofertas

Crea una oferta laboral.

Request body:

```json
{
  "cargo": "Jefe de Centro de Cultivo",
  "categoria": "Operaciones Centros de Cultivo",
  "ubicacion": "Puerto Montt",
  "modalidad": "presencial",
  "fechaPublicacion": "2026-11-13",
  "cupos": 2,
  "descripcion": "Liderazgo operacional y coordinación de faena.",
  "funciones": [
    "Supervisar operación diaria",
    "Coordinar turnos"
  ],
  "requisitos": [
    "Experiencia en operaciones acuícolas",
    "Manejo de equipos"
  ],
  "beneficios": [
    "Colación",
    "Bono de desempeño"
  ],
  "sueldo": "USD 2000-2500"
}
```

#### PUT /ofertas/{id}

Actualiza una oferta.

#### PATCH /ofertas/{id}/publicar

Publica una oferta.

#### PATCH /ofertas/{id}/despublicar

Despublica una oferta.

### 6.5 Postulaciones

#### GET /postulaciones

Lista postulaciones.

#### POST /postulaciones

Registra una postulación a una oferta.

Request body:

```json
{
  "ofertaId": 12,
  "candidatoId": 45,
  "cvNombre": "lorena-paredes-cv.pdf",
  "cvUrl": "https://storage.../lorena-paredes-cv.pdf"
}
```

#### GET /postulaciones/{id}/cv

Recupera el archivo adjunto del CV.

### 6.6 Solicitudes de evaluación

#### GET /solicitudes

Lista de solicitudes con filtros por estado y familia.

#### GET /solicitudes/{id}

Detalle de la solicitud.

#### POST /solicitudes

Crea una solicitud de evaluación.

```json
{
  "candidatoId": 45,
  "cargo": "Jefe de Centro de Cultivo Agua Mar",
  "familiaCargo": "Operaciones Centros de Cultivo",
  "fechaSolicitud": "2026-11-13",
  "responsable": "Ps. Camila Vargas (Evaluadora Senior)",
  "estado": "Pendiente"
}
```

#### PATCH /solicitudes/{id}

Actualiza estado, observaciones y dictamen.

### 6.7 Evaluaciones psicolaborales

#### PATCH /evaluaciones/{id}/dictamen

Registra fecha, resultado y observaciones.

```json
{
  "estado": "Finalizada",
  "fechaEvaluacion": "2026-11-15",
  "resultadoEvaluacion": "Recomendable",
  "observaciones": "Se sugiere revisión posterior del perfil de liderazgo."
}
```

## 7. Códigos HTTP esperados

| Código | Significado |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado |
| 204 | Eliminación exitosa |
| 400 | Datos inválidos |
| 401 | No autenticado |
| 403 | No autorizado |
| 404 | Recurso no encontrado |
| 409 | Conflicto de datos |
| 500 | Error interno |

## 8. Estructura de respuesta

```json
{
  "success": true,
  "data": {},
  "message": "Operación ejecutada con éxito",
  "errors": []
}
```

## 9. Swagger / OpenAPI

Se recomienda documentar la API con Swagger UI o OpenAPI 3.0.

Se deben incluir:

- descripción del endpoint
- parámetros
- ejemplos JSON
- códigos de respuesta
- autenticación JWT

## 10. Validaciones mínimas exigidas

- correo con formato válido
- cargo obligatorio
- archivo de CV con tipo y tamaño permitidos
- estado con valores permitidos
- no permitir finalizar sin dictamen

## 11. Evidencia de implementación sugerida

Para la entrega final, se recomienda documentar:

- ejemplo de requests con curl
- ejemplo de response JSON
- captura de Swagger UI
- resumen de pruebas de integración con la API

## 12. Cierre

Una API bien documentada y protegida es clave para la integración entre el frontend React y la capa de negocio, y permite validar la consistencia de la solución entregada a AquaChile.
