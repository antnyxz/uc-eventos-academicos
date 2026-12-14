describe('E2E - Gestión de Eventos Académicos (CRUD y Búsqueda)', () => {
  const uniqueSuffix = Date.now().toString().slice(-4);
  const createdTitle = `Taller E2E de Arquitectura Web ${uniqueSuffix}`;
  const updatedTitle = `Taller E2E Actualizado ${uniqueSuffix}`;

  beforeEach(() => {
    cy.visit('/');
    cy.contains('h1', 'Eventos Académicos Universitarios').should('be.visible');
  });

  it('muestra el catálogo inicial de eventos con sus cupos disponibles', () => {
    cy.contains('Arquitectura de Microservicios y Cloud Native').should('be.visible');
    cy.contains('Taller Práctico de React 18 y Testing Automatizado').should('be.visible');
    cy.contains('Cupo lleno').should('be.visible');
  });

  it('filtra eventos en tiempo real por título, ponente y tipo de evento', () => {
    cy.get('input[aria-label="Buscar eventos"]').type('Microservicios');
    cy.contains('Arquitectura de Microservicios y Cloud Native').should('be.visible');
    cy.contains('Taller Práctico de React 18 y Testing Automatizado').should('not.exist');

    cy.contains('button', 'Limpiar').click();
    cy.get('select[aria-label="Filtrar por tipo de evento"]').select('Seminario');
    cy.contains('Seminario de Inteligencia Artificial Generativa en Ingeniería').should('be.visible');
    cy.contains('Arquitectura de Microservicios y Cloud Native').should('not.exist');
  });

  it('ejecuta el flujo CRUD completo: crear, buscar, editar y eliminar un evento', () => {
    // 1. Crear evento
    cy.contains('button', 'Registrar Evento').click();
    cy.get('[role="dialog"]').should('be.visible');

    cy.fillEventForm({
      title: createdTitle,
      type: 'Taller',
      speaker: 'Ing. Roberto Campos E2E',
      date: '2026-12-29',
      time: '17:30',
      maxCapacity: 20,
      location: 'Laboratorio Digital C-105',
      description: 'Sesión práctica automatizada con Cypress para validar el flujo completo de eventos.',
    });

    cy.get('[role="dialog"]').contains('button', 'Registrar Evento').click();
    cy.contains(createdTitle).should('be.visible');
    cy.contains('20 cupos disponibles').should('be.visible');

    // 2. Buscar el evento creado
    cy.get('input[aria-label="Buscar eventos"]').clear().type(createdTitle);
    cy.contains(createdTitle).should('be.visible');

    // 3. Editar el evento creado
    cy.get(`button[aria-label="Editar ${createdTitle}"]`).click();
    cy.get('#event-title').clear().type(updatedTitle);
    cy.get('#event-capacity').clear().type('25');
    cy.get('[role="dialog"]').contains('button', 'Guardar Cambios').click();

    cy.get('input[aria-label="Buscar eventos"]').clear().type(updatedTitle);
    cy.contains(updatedTitle).should('be.visible');
    cy.contains('25 cupos disponibles').should('be.visible');

    // 4. Eliminar el evento con confirmación previa
    cy.get(`button[aria-label="Eliminar ${updatedTitle}"]`).click();
    cy.get('[role="dialog"]').contains('button', 'Sí, eliminar evento').click();

    cy.get('[role="alert"]').should('contain', 'fue eliminado correctamente');
    cy.get('input[aria-label="Buscar eventos"]').clear();
    cy.get('section[aria-label="Listado de eventos en tarjetas"]').should(
      'not.contain',
      updatedTitle
    );
  });
});
