describe('E2E - Gestión de Participantes e Inscripciones en Eventos', () => {
  const uniqueCode = `79${Date.now().toString().slice(-6)}`;
  const participant = {
    fullName: `Luciano Vargas E2E ${uniqueCode.slice(-3)}`,
    documentCode: uniqueCode,
    email: `${uniqueCode}@continental.edu.pe`,
    role: 'Estudiante',
  };

  it('registra un participante, lo inscribe en un evento, valida duplicados y cancela la inscripción', () => {
    // 1. Registrar participante en /participants
    cy.visit('/participants');
    cy.contains('h1', 'Gestión de Participantes').should('be.visible');

    cy.fillParticipantForm(participant);
    cy.contains('button', 'Registrar Participante').click();

    cy.contains(participant.fullName).should('be.visible');
    cy.contains(participant.documentCode).should('be.visible');

    // 2. Navegar a eventos y abrir detalle del evento #2 (Taller Práctico de React 18)
    cy.contains('a', 'Eventos').click();
    cy.contains('Taller Práctico de React 18 y Testing Automatizado').click();
    cy.url().should('include', '/events/2');

    // Capturar cupo disponible inicial
    cy.get('[data-testid="available-seats-count"]')
      .invoke('text')
      .then((initialSeatsText) => {
        const initialSeats = Number(initialSeatsText.trim());

        // 3. Inscribir participante recién creado
        cy.contains('button', 'Inscribir Participante').first().click();
        cy.get('#enrollment-participant-select').select(
          `${participant.fullName} (${participant.documentCode} · ${participant.role})`
        );
        cy.contains('button', 'Confirmar Inscripción').click();

        // Verificar que aparece en la lista de inscritos y el cupo disminuyó en 1
        cy.contains(participant.fullName).should('be.visible');
        cy.get('[data-testid="available-seats-count"]').should(
          'have.text',
          String(initialSeats - 1)
        );

        // 4. Intentar inscribir al mismo participante por segunda vez (validación de duplicado)
        cy.contains('button', 'Inscribir Participante').first().click();
        cy.get('#enrollment-participant-select').select(
          `${participant.fullName} (${participant.documentCode} · ${participant.role}) — Ya inscrito`
        );
        cy.contains('button', 'Confirmar Inscripción').click();

        cy.get('[role="dialog"]')
          .contains('El participante ya se encuentra inscrito en este evento.')
          .should('be.visible');
        cy.get('[role="dialog"]').contains('button', 'Cancelar').click();

        // 5. Filtrar inscritos por el DNI del participante
        cy.get('input[aria-label="Buscar participantes inscritos"]').type(
          participant.documentCode
        );
        cy.contains(participant.fullName).should('be.visible');

        // 6. Cancelar inscripción y verificar recuperación del cupo
        cy.get(`button[aria-label="Cancelar inscripción de ${participant.fullName}"]`).click();
        cy.get('[role="dialog"]').contains('button', 'Sí, cancelar inscripción').click();

        cy.get('[role="alert"]').should('contain', 'Se canceló la inscripción');
        cy.get('input[aria-label="Buscar participantes inscritos"]').clear();
        cy.get('section[aria-label="Participantes inscritos"]').should(
          'not.contain',
          participant.fullName
        );
        cy.get('[data-testid="available-seats-count"]').should(
          'have.text',
          String(initialSeats)
        );
      });

    // 7. Limpiar participante de prueba para dejar db.json limpio
    cy.visit('/participants');
    cy.get(`button[aria-label="Eliminar a ${participant.fullName}"]`).click();
    cy.get('[role="dialog"]').contains('button', 'Sí, eliminar').click();
    cy.get('[role="alert"]').should('contain', 'fue eliminado correctamente');
    cy.get('table').should('not.contain', participant.fullName);
  });
});
