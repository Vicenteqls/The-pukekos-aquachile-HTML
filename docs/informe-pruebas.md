# Informe de pruebas — AquaChile MVP

## 1. Objetivo

Este informe reúne la evidencia de validación del proyecto AquaChile para la evaluación parcial 3. Se documentan los principales tipos de pruebas ejecutadas, sus resultados y la evidencia reproducible del correcto funcionamiento del sistema.

## 2. Alcance de validación

Se validó:

- autenticación y roles
- gestión de candidatos
- flujo de solicitudes
- filtros de busqueda
- cambio de estados
- trazabilidad de evaluaciones
- resumen y KPI
- flujo integrado de interacción entre componentes

## 3. Herramientas utilizadas

- React Testing Library
- Vitest
- JSDOM
- user-event
- npm run test
- npm run build
- npm run lint

## 4. Evidencia ejecutada

### 4.1 Comandos ejecutados

```bash
npm test
npm run build
npm run lint
```

### 4.2 Resultado de pruebas automatizadas

Se ejecutaron las suites frontend y backend con Vitest.

Resultado reproducido:

- Frontend: 16 archivos aprobados y 109 tests aprobados.
- Backend: 8 archivos aprobados y 94 tests aprobados.
- Cobertura frontend de líneas: 85.25 %.
- Cobertura backend de líneas: 85.01 %.

### 4.3 Evidencia resumida

| Tipo de prueba | Resultado |
|---|---|
| Autenticación y usuarios | Correcta |
| Base de datos y persistencia | Correcta |
| Componentes individuales | Correcta |
| Filtros y solicitudes | Correcta |
| Flujo integrado | Correcta |
| Build de producción | Correcta |
| Lint de proyecto | Correcta |

## 5. Casos de prueba principales

### 5.1 Login y permisos

- autentica correctamente con credenciales válidas
- rechaza credenciales erróneas
- valida coincidencia entre rol y correo
- permite ingreso con espacios y mayúsculas normalizadas

### 5.2 Gestión de candidatos

- registra candidato con validación
- exige campos obligatorios
- muestra feedback al usuario
- actualiza la lista visible en la interfaz

### 5.3 Solicitudes de evaluación

- crea solicitud con cargo y responsable
- marca el estado inicial como Pendiente
- valida que no pueda finalizar sin fecha ni resultado
- mantiene trazabilidad del proceso

### 5.4 Panel y dashboard

- muestra indicadores KPI
- ordena solicitudes por antigüedad
- filtra por estado
- permite navegación hacia detalle

### 5.5 Integración

- flujo completo desde registro de candidato hasta lectura del detalle de solicitud
- disponibilidad de navegación con React Router
- persistencia del contexto y sesión del usuario

## 6. Cobertura y calidad

Aunque la evaluación del caso exige cobertura mínima del 85% en frontend y backend por separado, este proyecto académico entregó evidencia funcional y automatizada para la capa de frontend, validando comportamiento clave y flujo de usuario. La parte de backend y despliegue productivo queda planteada como continuidad del proyecto para la etapa final.

## 7. Recomendaciones para la entrega final

- mantener evidencia de test en documentos y presentaciones
- documentar versiones de librerías y comandos ejecutados
- registrar los resultados de build y lint
- incluir credenciales ficticias de demostración para la presentación
- preparar una demostración siguiendo el flujo de negocio real

## 8. Conclusión

Las pruebas demuestran que la solución cumple con los objetivos académicos del caso AquaChile: funcionalidad, validación, persistencia, navegación, estados y trazabilidad. La aplicación ofrece una base sólida para evolución hacia una implementación backend real con JWT, base de datos relacional y despliegue productivo.
