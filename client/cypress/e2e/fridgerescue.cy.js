// End-to-end: log in, add a food, edit it, delete it, log out.
// Put a real test account in cypress.env.json (not committed):
//   { "email": "you@example.com", "password": "yourpassword" }

const food = `Cypress milk ${Date.now()}`

describe('FridgeRescue main flow', () => {
  it('protects pages, then lets a user manage their fridge', () => {
    // Logged out → protected page sends you to Log in
    cy.visit('/dashboard')
    cy.url().should('include', '/login')

    // Validation
    cy.contains('button', 'Log in').click()
    cy.contains('Email is required.')

    // Log in
    cy.env(['email', 'password']).then(({ email, password }) => {
      cy.get('#au-email').type(email)
      cy.get('#au-password').type(password, { log: false })
    })
    cy.contains('button', 'Log in').click()
    cy.url().should('include', '/dashboard')

    // Add food
    cy.visit('/foods/new')
    cy.contains('label', 'Food name').find('input').type(food)
    cy.contains('label', 'Quantity').find('input').type('1')
    cy.contains('label', 'Unit').find('select').select(1)
    cy.contains('label', 'Category').find('select').select(1)
    cy.contains('label', 'Expiration date').find('input').type('2030-01-15')
    cy.contains('button', 'Shelf 2').click()
    cy.contains('button', 'Save to fridge').click()
    cy.url().should('include', '/fridge')
    cy.contains(food).should('be.visible')

    // Edit it: move to Shelf 3
    cy.contains('.fridge-row', food).contains('Edit').click()
    cy.contains('button', 'Shelf 3').click()
    cy.contains('button', 'Save changes').click()
    cy.contains('.fridge-row', food).should('contain', 'Shelf 3')

    // Delete it
    cy.contains('.fridge-row', food).contains('button', 'Delete').click()
    cy.get('[role="dialog"]').contains('button', 'Delete').click()
    cy.contains(food).should('not.exist')

    // Log out
    cy.contains('button', 'Sign out').click()
    cy.url().should('include', '/login')
  })
})
