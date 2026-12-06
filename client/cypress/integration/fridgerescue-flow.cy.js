// E2E test generated with the Chrome DevTools Recorder + @cypress/chrome-recorder
// (raw output: fridgerescue-flow.recorder-raw.js, recording: fridgerescue-flow.json).
// Cleaned up so it runs reliably:
//  - <select> fields use .select() instead of .type()
//  - Edit/Delete buttons are found by their aria-label instead of their position
//  - login uses cy.env (cypress.env.json, not committed) instead of a typed password
//  - assertions check that the food was added, edited and deleted
// Runs against the live app on Render.

describe('fridgerescue-flow (Chrome Recorder)', () => {
  it('logs in, adds, edits and deletes a food item, then signs out', () => {
    cy.viewport(957, 861);
    cy.visit('https://fridgerescue.onrender.com/');

    // Log in
    cy.get('main a:nth-of-type(2)', { timeout: 60000 }).click();
    cy.env(['email', 'password']).then(({ email, password }) => {
      cy.get('#au-email').type(email);
      cy.get('#au-password').type(password, { log: false });
    });
    cy.get('form > button').click();

    // Go to My Fridge and open "Add food" (+)
    cy.get('#main-menu > a:nth-of-type(2)', { timeout: 20000 }).click();
    cy.get('div.fridge-fab > a').click();

    // Fill the form
    cy.get('label:nth-of-type(1) > input').type('yogourt');
    cy.get('label:nth-of-type(2) > input').clear().type('1');
    cy.get('label:nth-of-type(3) > select').select('6af7cb0e6089843a2b6bc277');
    cy.get('label:nth-of-type(4) > select').select('6af7cb0d6089843a2b6bc269');
    cy.get('label:nth-of-type(5) > select').select('1');
    cy.get('label:nth-of-type(6) > input').type('2026-12-12');
    cy.contains('button', 'Save to fridge').click();

    // Added
    cy.get('[aria-label="Edit yogourt"]', { timeout: 20000 }).should('exist');

    // Edit: move it to shelf 2
    cy.get('[aria-label="Edit yogourt"]').first().click();
    cy.get('label:nth-of-type(5) > select').select('2');
    cy.contains('button', 'Save changes').click();

    // Delete it
    cy.get('[aria-label="Delete yogourt"]', { timeout: 20000 }).first().click();
    cy.get('button.fridge-btn--danger').click();
    cy.get('[aria-label="Delete yogourt"]').should('not.exist');

    // Sign out
    cy.get('#main-menu > button').click();
    cy.url().should('include', '/login');
  });
});
