/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      login(email: string, password: string): Chainable<void>;
      logout(): Chainable<void>;
    }
  }
}

Cypress.Commands.add("login", (email: string, password: string) => {
  cy.visit("/");

  // Wait for login form and ensure inputs are not disabled
  cy.get('input[name="email"]', { timeout: 10000 })
    .should("be.visible")
    .should("not.be.disabled")
    .type(email);

  cy.get('input[name="password"]', { timeout: 5000 })
    .should("be.visible")
    .should("not.be.disabled")
    .type(password);

  // Submit form and verify redirect
  cy.get('button[type="submit"]').should("be.visible").should("not.be.disabled").click();

  cy.url().should("include", "/dashboard");

  // Wait for sidebar to be ready and ensure page is fully loaded
  cy.get('[data-sidebar="sidebar"]').should("be.visible");
  
  // Wait for any loading states to clear
  cy.get("body").should("not.contain", "Loading...");
  
  // Small wait to ensure all auth state is settled
  cy.wait(500);
});

Cypress.Commands.add("logout", () => {
  cy.get('[data-testid="logout-button"]').click();
  cy.url().should("include", "/");
});

export {};
