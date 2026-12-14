# UC Eventos Académicos

Aplicación web tipo SPA desarrollada con React y Vite para gestionar eventos académicos universitarios (conferencias, talleres y seminarios), administrar participantes y controlar inscripciones con validación de cupos en tiempo real.

Proyecto de Evaluación Final - Desarrollo de Aplicaciones Web (NRC 38687)  
Universidad Continental

## Funcionalidades

- **Gestión de eventos:** Registro, listado en vista de tarjetas y tabla, búsqueda en tiempo real por título, ponente o lugar, filtrado por tipo de evento, edición y eliminación con confirmación.
- **Gestión de participantes:** Registro de estudiantes y docentes validando DNI o código y correo institucional único.
- **Control de inscripciones:** Inscripción de participantes existentes o nuevos, validación de cupos disponibles, bloqueo de inscripciones duplicadas y consulta o cancelación de inscritos por evento.
- **Integración REST y pruebas:** Consumo de API mediante Axios con interceptores y manejo de estados HTTP, junto con pruebas unitarias, de integración y E2E.

## Tecnologías utilizadas

| Capa | Herramientas |
| :--- | :--- |
| Frontend | React 18, Vite 5, React Router DOM 6 |
| Interfaz | Bootstrap 5, Bootstrap Icons, CSS |
| Cliente HTTP | Axios |
| Backend simulado | json-server (`api/db.json`) |
| Testing | Jest 29, React Testing Library, Cypress 13 |

## Estructura del proyecto

```text
uc-eventos-academicos/
├── api/
│   └── db.json
├── cypress/
│   ├── e2e/
│   └── support/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── tests/
│   ├── utils/
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .env.example
├── package.json
└── vite.config.js
```

## Instalación y ejecución local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Variables de entorno:**
   El proyecto incluye un archivo `.env` configurado para entorno local (basado en `.env.example`):
   ```env
   VITE_API_URL=http://localhost:3001
   VITE_API_TIMEOUT=10000
   VITE_APP_NAME=UC Eventos Académicos
   ```

3. **Iniciar la API simulada (Terminal 1):**
   ```bash
   npm run server
   ```
   Disponible en `http://localhost:3001` (`/events`, `/participants`, `/enrollments`).

4. **Iniciar el frontend (Terminal 2):**
   ```bash
   npm run dev
   ```
   Disponible en `http://localhost:5173`.

## Pruebas automatizadas

- **Unitarias, componentes e integración (Jest + RTL):**
  ```bash
  npm test
  ```
- **Cobertura de código:**
  ```bash
  npm run test:coverage
  ```
- **End-to-End (Cypress)** *(requiere `npm run server` y `npm run dev` activos)*:
  ```bash
  npm run cy:run
  ```
- **Compilación de producción:**
  ```bash
  npm run build
  ```

## Datos académicos

- **Estudiante:** Jarel Antony Sullcapuma Luna
- **Docente:** Christian Alonso Vega Cervantes
- **Asignatura:** Desarrollo de Aplicaciones Web (NRC 38687)