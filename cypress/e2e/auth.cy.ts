describe("Authentication Flow", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("should redirect to login page when not authenticated", () => {
    cy.url().should("not.include", "/dashboard");
    cy.contains("Login").should("be.visible");
  });

  it("should show validation errors for invalid login", () => {
    cy.visit("/");
    cy.get('button[type="submit"]').click();

    // Check for form validation errors
    cy.get('input[name="email"]').should("have.attr", "required");
    cy.get('input[name="password"]').should("have.attr", "required");
  });

  it("should login with valid credentials", () => {
    cy.fixture("users").then(users => {
      cy.visit("/");
      cy.get('input[name="email"]').type("admin");
      cy.get('input[name="password"]').type("admin123");
      cy.get('button[type="submit"]').click();

      // Should redirect to dashboard after successful login
      cy.url().should("include", "/dashboard");
    });
  });

  it("should navigate to register page from login", () => {
    cy.visit("/");
    cy.contains("Register").click();
    cy.url().should("include", "/register");
    cy.contains("Create your account").should("be.visible");
  });

  it("should show validation errors for invalid registration", () => {
    cy.visit("/register");
    cy.get('button[type="submit"]').click();

    // Check for form validation errors
    cy.get('input[name="name"]').should("have.attr", "required");
    cy.get('input[name="email"]').should("have.attr", "required");
    cy.get('input[name="password"]').should("have.attr", "required");
  });

  it("should logout successfully", () => {
    // First login
    cy.fixture("users").then(users => {
      cy.login(users.testUser.email, users.testUser.password);

      // Then logout
      cy.logout();
    });
  });
});
