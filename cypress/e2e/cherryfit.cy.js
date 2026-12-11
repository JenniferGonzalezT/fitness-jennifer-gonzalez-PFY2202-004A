describe('CherryFit - Pruebas E2E con MSW (REST + GraphQL)', () => {
  beforeEach(() => {
    // Limpiar localStorage antes de cada prueba para evitar estado residual entre tests
    cy.clearLocalStorage();
  });

  it('1. Carga la estructura principal y los planes de entrenamiento desde la API REST', () => {
    // Cargar la vista principal
    cy.visit('/');

    // Verificar estructura general (navegación, pie de página y título principal)
    cy.get('nav').should('be.visible');
    cy.get('footer').should('be.visible');
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');

    // Verificar que se rendericen las tarjetas iniciales desde el mock REST
    cy.get('[data-testid^="workout-card-"]').should('have.length.at.least', 4);
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');
  });

  it('2. Filtra por categoría y búsqueda en tiempo real y muestra estado vacío sin coincidencias', () => {
    cy.visit('/');

    // Confirmar presencia inicial de planes de distintas categorías
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');

    // Filtrar por categoría "Fuerza"
    cy.get('[data-testid="filtro-categoria-Fuerza"]').click();
    cy.contains('Fuerza Tren Superior').should('be.visible');
    cy.contains('Cardio HIIT Explosivo').should('not.exist');

    // Volver a "Todas" y filtrar por texto en el buscador
    cy.get('[data-testid="filtro-categoria-Todas"]').click();
    cy.get('[data-testid="input-buscar-entrenamiento"]').type('HIIT');
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('not.exist');

    // Buscar un término inexistente y verificar el estado vacío
    cy.get('[data-testid="input-buscar-entrenamiento"]')
      .clear()
      .type('RutinaInexistenteXYZ');
    cy.get('[data-testid="estado-vacio"]').should('be.visible');
  });

  it('3. Registra un nuevo entrenamiento desde el formulario, muestra Toast y lo incorpora al listado', () => {
    cy.visit('/');

    // Completar y enviar el formulario de nuevo entrenamiento
    cy.get('[data-testid="input-titulo"]').type('Full Body E2E');
    cy.get('[data-testid="input-duracion"]').type('35');
    cy.get('[data-testid="select-categoria"]').select('Fuerza');
    cy.get('[data-testid="btn-guardar-entrenamiento"]').click();

    // Validar notificación Toast y aparición del nuevo plan en el listado
    cy.get('[data-testid="toast-notificacion"]')
      .should('be.visible')
      .and('contain.text', 'Full Body E2E');

    cy.contains('Full Body E2E').should('be.visible');
  });

  it('4. Navega al detalle vía GraphQL, persiste progreso en localStorage, usa Desmarcar todo y vuelve a Home', () => {
    cy.visit('/');

    // Navegar a la vista de detalle y comprobar datos cargados vía GraphQL
    cy.get('[data-testid="btn-ver-detalle-cardio-hiit"]').click();

    cy.url().should('include', '/entrenamiento/cardio-hiit');
    cy.get('[data-testid="detalle-titulo"]').should(
      'have.text',
      'Cardio HIIT Explosivo',
    );
    cy.get('[data-testid="detalle-calorias"]').should('contain.text', '380');
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '0%');

    // Marcar un ejercicio y verificar actualización del porcentaje
    cy.get('[data-testid="checkbox-ejercicio-ej-1"]').check();
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '33%');

    // Recargar la página para comprobar que el progreso se conserva en localStorage
    cy.reload();
    cy.get('[data-testid="checkbox-ejercicio-ej-1"]').should('be.checked');
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '33%');

    // Usar "Desmarcar todo" y verificar que el progreso vuelve a 0%
    cy.get('[data-testid="btn-desmarcar-todo"]').should('be.visible').click();
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '0%');
    cy.get('[data-testid="btn-desmarcar-todo"]').should('not.exist');

    // Regresar al listado principal
    cy.get('[data-testid="link-volver-listado"]').click();
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');
  });

  it('5. Maneja error GraphQL en detalle y recupera los datos al reintentar', () => {
    // Cargar la vista inicial y asegurar que MSW esté expuesto en window
    cy.visit('/');
    cy.window().should('have.property', 'msw');

    // Simular un error GraphQL únicamente en la siguiente operación ({ once: true })
    cy.window().then((win) => {
      const { worker, graphql, HttpResponse } = win.msw;

      worker.use(
        graphql.operation(
          () => {
            return HttpResponse.json(
              {
                errors: [{ message: 'Error simulado en GraphQL' }],
              },
              { status: 200 },
            );
          },
          { once: true },
        ),
      );
    });

    // Navegar en SPA hacia el detalle para disparar la consulta GraphQL con error
    cy.get('[data-testid="btn-ver-detalle-cardio-hiit"]').click();

    // Verificar que se muestra el mensaje de error y pulsar Reintentar
    cy.get('[data-testid="mensaje-error"]').should('be.visible');
    cy.get('[data-testid="btn-reintentar"]').click();

    // Comprobar que el error desaparece y se cargan los datos reales del detalle
    cy.get('[data-testid="mensaje-error"]').should('not.exist');
    cy.get('[data-testid="detalle-titulo"]').should(
      'have.text',
      'Cardio HIIT Explosivo',
    );
    cy.get('[data-testid="detalle-calorias"]').should('contain.text', '380');
  });

  it('6. Maneja error REST en el listado y recupera los entrenamientos al reintentar', () => {
    cy.visit('/');
    cy.window().should('have.property', 'msw');
    cy.get('[data-testid^="workout-card-"]').should('have.length.at.least', 4);

    // Simular respuesta 500 en la próxima petición GET /api/entrenamientos
    cy.window().then((win) => {
      const { worker, http, HttpResponse } = win.msw;

      worker.use(
        http.get(
          '*/api/entrenamientos',
          () => {
            return HttpResponse.json(
              { message: 'Error simulado en el listado REST' },
              { status: 500 },
            );
          },
          { once: true },
        ),
      );
    });

    // Disparar una nueva consulta del listado desde el formulario sin recargar la página
    cy.get('[data-testid="input-titulo"]').type('Rutina Prueba Error');
    cy.get('[data-testid="input-duracion"]').type('30');
    cy.get('[data-testid="select-categoria"]').select('Cardio');
    cy.get('[data-testid="btn-guardar-entrenamiento"]').click();

    // Verificar el estado de error y ejecutar el reintento
    cy.get('[data-testid="mensaje-error"]').should('be.visible');
    cy.get('[data-testid="btn-reintentar"]').click();

    // Verificar que desaparece el error y se recupera el listado con los entrenamientos
    cy.get('[data-testid="mensaje-error"]').should('not.exist');
    cy.get('[data-testid^="workout-card-"]').should('have.length.at.least', 4);
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
  });

  it('7. Muestra la vista NotFound (404) en una ruta inexistente y permite volver al inicio', () => {
    // Visitar una ruta no definida en el enrutador
    cy.visit('/ruta-que-no-existe');

    // Verificar la vista 404 y el botón de retorno al inicio
    cy.get('[data-testid="vista-not-found"]')
      .should('be.visible')
      .and('contain.text', '404');

    cy.get('[data-testid="btn-404-inicio"]').click();
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');
  });
});
