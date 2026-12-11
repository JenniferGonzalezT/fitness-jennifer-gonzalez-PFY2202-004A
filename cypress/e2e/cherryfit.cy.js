describe('CherryFit - Pruebas E2E con MSW (REST + GraphQL)', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('1. Carga la estructura principal y los planes de entrenamiento desde la API REST', () => {
    cy.get('nav').should('be.visible');
    cy.get('footer').should('be.visible');
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');

    cy.get('[data-testid^="workout-card-"]').should('have.length.at.least', 4);
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');
  });

  it('2. Filtra por categoría y búsqueda en tiempo real y muestra estado vacío sin coincidencias', () => {
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');

    cy.get('[data-testid="filtro-categoria-Fuerza"]').click();
    cy.contains('Fuerza Tren Superior').should('be.visible');
    cy.contains('Cardio HIIT Explosivo').should('not.exist');

    cy.get('[data-testid="filtro-categoria-Todas"]').click();
    cy.get('[data-testid="input-buscar-entrenamiento"]').type('HIIT');
    cy.contains('Cardio HIIT Explosivo').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('not.exist');

    cy.get('[data-testid="input-buscar-entrenamiento"]')
      .clear()
      .type('RutinaInexistenteXYZ');
    cy.get('[data-testid="estado-vacio"]').should('be.visible');
  });

  it('3. Registra un nuevo entrenamiento desde el formulario, muestra Toast y lo incorpora al listado', () => {
    cy.get('[data-testid="input-titulo"]').type('Full Body E2E');
    cy.get('[data-testid="input-duracion"]').type('35');
    cy.get('[data-testid="select-categoria"]').select('Fuerza');
    cy.get('[data-testid="btn-guardar-entrenamiento"]').click();

    cy.get('[data-testid="toast-notificacion"]')
      .should('be.visible')
      .and('contain.text', 'Full Body E2E');

    cy.contains('Full Body E2E').should('be.visible');
  });

  it('4. Navega al detalle vía GraphQL, actualiza progreso, usa Desmarcar todo y vuelve a Home', () => {
    cy.get('[data-testid="btn-ver-detalle-cardio-hiit"]').click();

    cy.url().should('include', '/entrenamiento/cardio-hiit');
    cy.get('[data-testid="detalle-titulo"]').should(
      'have.text',
      'Cardio HIIT Explosivo',
    );
    cy.get('[data-testid="detalle-calorias"]').should('contain.text', '380');
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '0%');

    cy.get('[data-testid="checkbox-ejercicio-ej-1"]').check();
    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '33%');
    cy.get('[data-testid="btn-desmarcar-todo"]').should('be.visible').click();

    cy.get('[data-testid="porcentaje-progreso"]').should('have.text', '0%');
    cy.get('[data-testid="btn-desmarcar-todo"]').should('not.exist');

    cy.get('[data-testid="link-volver-listado"]').click();
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');
  });

  it('5. Muestra la vista NotFound (404) en una ruta inexistente y permite volver al inicio', () => {
    cy.visit('/ruta-que-no-existe');

    cy.get('[data-testid="vista-not-found"]')
      .should('be.visible')
      .and('contain.text', '404');

    cy.get('[data-testid="btn-404-inicio"]').click();
    cy.contains('h1', /planes de entrenamiento/i).should('be.visible');
  });
});
