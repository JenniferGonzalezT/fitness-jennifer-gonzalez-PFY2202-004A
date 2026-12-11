# 🍒 CherryFit — Seguimiento de Planes de Entrenamiento

## 📎 Descripción

Aplicación web SPA (Single Page Application) desarrollada con React y Vite para la asignatura **Desarrollo Frontend II (PFY2202)**. Permite explorar planes de entrenamiento, filtrar por categoría o búsqueda en tiempo real, registrar nuevos planes, consultar el detalle de ejercicios y calorías quemadas, y llevar el seguimiento del progreso por rutina con persistencia local, integrando una **arquitectura híbrida REST + GraphQL** sobre un backend simulado con **Mock Service Worker (MSW)** y **Apollo Client**.


## 🚀 Características Principales

- **Integración Híbrida (REST + GraphQL) con MSW:**
  - **API REST (`GET /api/entrenamientos` y `POST /api/entrenamientos`):** Permite consultar el listado de planes de entrenamiento y registrar nuevos planes con latencia simulada.

  - **API GraphQL (`GetDetalleEntrenamiento($entrenamientoId: ID!)`):** Consultada mediante **Apollo Client** (`useQuery`) para obtener calorías quemadas y el detalle de ejercicios y repeticiones de cada plan.

  - **Configuración con MSW:** Intercepción de peticiones tanto en el navegador (`msw/browser`) como en pruebas automatizadas (`msw/node`) con reinicio de estado en memoria (`resetMockDB`).

- **Custom Hook `useFetch` con Caché y Control de Peticiones:**
  - Caché en memoria, deduplicación de solicitudes, cancelación con `AbortController`, soporte para limpiar caché (`limpiarCacheFetch`), reintentos manuales (`reintentar`) y traducción de errores a mensajes claros en español.

- **Seguimiento de Progreso y Persistencia en `localStorage`:**
  - Marcado y desmarcado individual de ejercicios, cálculo de porcentaje de avance (`calcularProgreso`), botón **Desmarcar todo** cuando hay ejercicios completados y guardado automático por plan (`cherryfit_progreso_<id>`).

- **Validación Defensiva y Selectores Estables (`data-testid`):**
  - Validadores puros en `src/utils/validators.js` (`esEntrenamientoValido`, `esEjercicioValido`, `esDetalleValido`, `validarEntrenamientos`, `validarDetalleEntrenamiento`, `validarFormularioEntrenamiento`, `calcularProgreso`, `filtrarEntrenamientos`).

  - Uso consistente de atributos `data-testid` junto con roles y etiquetas accesibles para pruebas desacopladas de cambios visuales.

- **Enrutamiento, Code Splitting y Diseño con Tailwind CSS:**
  - Rutas centralizadas en `src/routes/routes.config.jsx` con carga diferida (`React.lazy` + `<Suspense>`), vista de detalle parametrizada (`/entrenamiento/:id`) y ruta comodín `404` (`NotFound`).

  - Paleta personalizada (`color-primario`, `color-secundario`, `color-claro`, `color-oscuro`) y clases reutilizables en `src/index.css` con `@layer components`.


## 🛠️ Tecnologías Utilizadas

- **Core:** React 19 (`useState`, `useEffect`, `useMemo`, `Suspense`, `lazy`)
- **Build Tool:** Vite 8
- **Enrutamiento:** React Router (`react-router`)
- **Cliente GraphQL:** Apollo Client (`@apollo/client`, `graphql`)
- **API Mocking:** Mock Service Worker (`msw` v2)
- **Estilos:** Tailwind CSS v3
- **Despliegue:** GitHub Pages (`gh-pages`)
- **Testing Unitario e Integración:** Jest, React Testing Library (`@testing-library/react`, `user-event`, `jest-dom`), `jest-fixed-jsdom`, Babel y MSW (`msw/node`)
- **Testing E2E:** Cypress (`cypress`)
- **Calidad de Código (Linting):** ESLint (`eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)


## 📂 Estructura del Proyecto

```text
fitness/
├── cypress/
│   ├── e2e/
│   │   └── cherryfit.cy.js              # 7 pruebas E2E de flujos completos con MSW (REST + GraphQL)
│   ├── fixtures/
│   │   └── example.json                 # Datos de ejemplo generados por Cypress
│   └── support/
│       ├── commands.js                  # Comandos personalizados de Cypress
│       └── e2e.js                       # Soporte global y reset de handlers MSW tras cada prueba
├── docs/
│   ├── cobertura-jest.png               # Captura del reporte de cobertura de Jest
│   ├── linting.png                      # Captura de validación sin errores con ESLint
│   └── pruebas-cypress.png              # Captura de ejecución de pruebas E2E en Cypress
├── public/
│   └── mockServiceWorker.js             # Service Worker generado por MSW
├── src/
│   ├── components/
│   │   ├── CampoFormulario.jsx          # Campo de formulario reutilizable y accesible
│   │   ├── ContenidoDetalleEntrenamiento.jsx # Lógica y vista interna del detalle
│   │   ├── EntrenamientoCard.jsx        # Tarjeta de plan de entrenamiento
│   │   ├── EstadoConsulta.jsx           # Gestor unificado de carga, error y vacío
│   │   ├── FiltrosEntrenamientos.jsx    # Filtros por categoría y búsqueda
│   │   ├── Footer.jsx                   # Pie de página
│   │   ├── FormularioEntrenamiento.jsx  # Formulario de creación de planes
│   │   ├── ListaEjercicios.jsx          # Listado interactivo de ejercicios
│   │   ├── MensajeError.jsx             # Alerta accesible (role="alert") con reintento
│   │   ├── Navbar.jsx                   # Barra de navegación
│   │   ├── ResumenProgresoEntrenamiento.jsx # Resumen de calorías y barra de avance
│   │   ├── SelectorEjercicios.jsx       # Selector/gestor de ejercicios en formulario
│   │   ├── Spinner.jsx                  # Indicador accesible de carga (role="status")
│   │   ├── Toast.jsx                    # Notificación temporal con cierre
│   │   └── __tests__/                   # Pruebas unitarias y de componentes
│   ├── graphql/
│   │   ├── client.js                    # Fábrica de ApolloClient e InMemoryCache
│   │   └── queries.js                   # Consulta GraphQL GET_DETALLE_ENTRENAMIENTO
│   ├── hooks/
│   │   └── useFetch.js                  # Hook REST con caché, cancelación y reintento
│   ├── mocks/
│   │   ├── browser.js                   # Worker MSW para el navegador
│   │   ├── data.js                      # Datos iniciales y latencias configurables
│   │   ├── handlers.js                  # Manejadores REST y GraphQL
│   │   └── server.js                    # Servidor MSW para pruebas con Jest
│   ├── pages/
│   │   ├── DetalleEntrenamiento.jsx     # Vista de detalle por parámetro :id
│   │   ├── Home.jsx                     # Vista principal de planes, filtros y creación
│   │   └── NotFound.jsx                 # Vista comodín para rutas inexistentes (404)
│   ├── routes/
│   │   └── routes.config.jsx            # Rutas centralizadas con React.lazy
│   ├── test-utils/
│   │   └── renderConProveedores.jsx     # Helper de renderizado con Router y Apollo
│   ├── utils/
│   │   └── validators.js                # Validaciones, filtros y cálculo de progreso
│   ├── App.jsx                          # Layout principal, rutas y Suspense
│   ├── App.test.jsx                     # Pruebas de integración del layout y rutas
│   ├── index.css                        # Directivas Tailwind y clases @layer components
│   ├── main.jsx                         # Punto de entrada e inicialización de MSW
│   └── setupTests.js                    # Configuración global de Jest y MSW
├── babel.config.cjs                     # Transformación para Jest en modo ESM
├── cypress.config.js                    # Configuración de Cypress (baseUrl)
├── eslint.config.js                     # Reglas de ESLint para React, Jest y Cypress
├── index.html
├── jest.config.cjs                      # Configuración de Jest y umbrales de cobertura
├── package-lock.json
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── vite.config.js
```


## 🧪 Pruebas Automatizadas y Calidad de Código

### 1. Pruebas Unitarias e Integración (Jest + RTL + MSW)

```bash
# Ejecutar todas las suites de pruebas
npm test

# Ejecutar pruebas con reporte de cobertura
npm run test:coverage
```

### Resumen de cobertura (16 suites · 75 pruebas aprobadas)
| Métrica | Cobertura obtenida | Mínimo requerido |
| :--- | :--- | :--- |
| Sentencias (Stmts) | 97.27 % | 90 % |
| Funciones (Funcs) | 98.87 % | 90 % |
| Líneas (Lines) | 97.81 % | 90 % |
| Ramas (Branch) | 93.30 % | — |

#### Captura `npm run test:coverage`:
![Reporte de cobertura con Jest](docs/cobertura-jest.png)


### 2. Pruebas End-to-End (E2E) con Cypress
Las pruebas E2E validan los flujos completos en el navegador con Vite y MSW activos (`cypress/e2e/cherryfit.cy.js`):
1. **Carga inicial del catálogo (REST + MSW):** Verifica `nav`, `footer`, `h1` y los planes iniciales de entrenamiento.

2. **Filtros por categoría y búsqueda en tiempo real:** Filtra por categoría, busca por texto y comprueba el estado vacío sin coincidencias.

3. **Registro de nuevo entrenamiento:** Completa el formulario, verifica la notificación `Toast` y confirma que el plan aparece en el listado.

4. **Detalle vía GraphQL, progreso y `Desmarcar todo`:** Navega al detalle, marca ejercicios, verifica persistencia en `localStorage`, usa **Desmarcar todo** y vuelve a `Home`.

5. **Error y recuperación en GraphQL (detalle):** Simula un error GraphQL, valida el mensaje de error y verifica la recuperación de datos al reintentar.

6. **Error y recuperación en REST (listado):** Simula un error `500` en `GET /api/entrenamientos`, valida el mensaje de error y comprueba la recuperación del listado al reintentar.

7. **Ruta inexistente (`404`):** Visita una ruta no válida, verifica `NotFound` y regresa a la página principal.


#### Opción 1: Ejecución manual (dos terminales)
En una terminal, levanta el servidor local de desarrollo:

```bash
npm run dev
```

En una segunda terminal, ejecuta Cypress en modo visual o en consola:

```bash
# Modo visual
npm run cy:open

# Modo consola
npm run cy:run
```


#### Opción 2: Ejecución automática (`start-server-and-test`)
Levanta automáticamente el servidor de Vite, espera que responda en `http://localhost:5173`, ejecuta la suite E2E y detiene el servidor al finalizar (requiere que el puerto `5173` esté disponible al iniciar):

```bash
npm run cy:e2e
```

#### Captura `npm run cy:e2e`:
![Ejecución de pruebas E2E con Cypress](docs/pruebas-cypress.png)


### 3. Linting (ESLint)
```bash
# Validar sintaxis, reglas de React Hooks, Jest y Cypress
npm run lint
```

#### Captura `npm run lint`:
![Ejecución de Linting](docs/linting.png)


## ⚙️ Instrucciones de Instalación y Ejecución

Para correr este proyecto en tu entorno local, sigue estos pasos:

1. Clona este repositorio:
```bash
git clone https://github.com/JenniferGonzalezT/fitness-jennifer-gonzalez-PFY2202-004A.git
```

2. Ingresa al directorio del proyecto:
```bash
cd fitness-jennifer-gonzalez-PFY2202-004A
```

3. Instala las dependencias:
```bash
npm install
```

4. Inicia el servidor local de desarrollo:
```bash
npm run dev
```

5. Abre en tu navegador la URL indicada en la terminal (por defecto http://localhost:5173).


## 🔗 Enlaces del Proyecto

* **Repositorio en GitHub:** https://github.com/JenniferGonzalezT/fitness-jennifer-gonzalez-PFY2202-004A.git

* **Sitio Web Publicado (GitHub Pages):** https://jennifergonzalezt.github.io/fitness-jennifer-gonzalez-PFY2202-004A/
