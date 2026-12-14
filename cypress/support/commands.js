// Comandos personalizados de Cypress para los flujos E2E de UC Eventos Académicos

Cypress.Commands.add('fillEventForm', (eventData) => {
  cy.get('#event-title').clear().type(eventData.title);
  cy.get('#event-type').select(eventData.type);
  cy.get('#event-speaker').clear().type(eventData.speaker);
  cy.get('#event-date').clear().type(eventData.date);
  cy.get('#event-time').clear().type(eventData.time);
  cy.get('#event-capacity').clear().type(String(eventData.maxCapacity));
  cy.get('#event-location').clear().type(eventData.location);
  cy.get('#event-description').clear().type(eventData.description);
});

Cypress.Commands.add('fillParticipantForm', (participantData) => {
  cy.get('#participant-fullName').clear().type(participantData.fullName);
  cy.get('#participant-documentCode').clear().type(participantData.documentCode);
  cy.get('#participant-role').select(participantData.role);
  cy.get('#participant-email').clear().type(participantData.email);
});
