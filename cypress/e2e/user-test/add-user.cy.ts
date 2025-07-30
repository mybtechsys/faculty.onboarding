describe("Add User Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully add a new user with faculty role", () => {
    // Generate random test data
    const timestamp = Date.now();
    const randomUser = {
      username: `testuser${timestamp}`,
      email: `testuser${timestamp}@rsr.com`,
      password: `password${timestamp}`,
      firstName: `TestFirst${timestamp}`,
      lastName: `TestLast${timestamp}`,
      code: `CODE${timestamp}`,
      position: `TestPosition${timestamp}`,
      institute: `TestInstitute${timestamp}`
    };

    // Navigate to users page
    cy.visit("/dashboard/users");
    cy.url().should("include", "/dashboard/users");
    
    // Verify users page loaded
    cy.contains("User Management").should("be.visible");
    cy.contains("Manage system users and their access levels").should("be.visible");

    // Wait for any loading to complete and ensure the table/page is ready
    cy.get("body").should("not.contain", "Loading...");
    
    // Wait a moment for React Query to finish loading
    cy.wait(1000);

    // Click Add User button with more specific selector
    cy.get("button").contains("Add User").should("be.visible").click();

    // Verify Add User dialog opened with increased timeout
    cy.contains("Add New User", { timeout: 10000 }).should("be.visible");
    cy.contains("Enter the details for the new system user", { timeout: 5000 }).should("be.visible");

    // Fill out the form fields with better error handling
    cy.get('input[name="username"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.username);
    cy.get('input[name="email"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.email);
    cy.get('input[name="password"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.password);
    cy.get('input[name="firstName"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.firstName);
    cy.get('input[name="lastName"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.lastName);
    cy.get('input[name="code"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.code);
    cy.get('input[name="position"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.position);
    cy.get('input[name="institute"]', { timeout: 5000 }).should("be.visible").clear().type(randomUser.institute);

    // Select Faculty role from dropdown with timeout
    cy.get('label').contains("Role").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Faculty", { timeout: 3000 }).click();

    // Verify Status is set to Active (should be default)
    cy.get('label').contains("Status").parent().find('button[role="combobox"]').should("contain", "Active");

    // Submit the form with more specific selector
    cy.get('button[type="submit"]').contains("Add User").should("be.visible").click();

    // Verify success message with timeout
    cy.contains("User created successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Add New User").should("not.exist");

    // Wait for the table to refresh and show the new user
    cy.wait(2000);

    // Verify user appears in the table (search for the username)
    cy.contains(randomUser.username, { timeout: 5000 }).should("be.visible");
    cy.contains(randomUser.email, { timeout: 5000 }).should("be.visible");
  });

  it("should show validation errors for invalid form data", () => {
    // Navigate to users page
    cy.visit("/dashboard/users");
    
    // Wait for page to load
    cy.contains("User Management").should("be.visible");
    cy.wait(1000);
    
    // Click Add User button
    cy.get("button").contains("Add User").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Add New User", { timeout: 5000 }).should("be.visible");

    // Try to submit empty form
    cy.get('button[type="submit"]').contains("Add User").click();

    // Verify validation errors appear
    cy.contains("Username must be at least 3 characters").should("be.visible");
    cy.contains("Invalid email address").should("be.visible");
    cy.contains("Password must be at least 6 characters").should("be.visible");
    cy.contains("First name is required").should("be.visible");
    cy.contains("Last name is required").should("be.visible");
  });

  it("should allow cancelling the add user dialog", () => {
    // Navigate to users page
    cy.visit("/dashboard/users");
    
    // Wait for page to load
    cy.contains("User Management").should("be.visible");
    cy.wait(1000);
    
    // Click Add User button
    cy.get("button").contains("Add User").should("be.visible").click();

    // Verify dialog is open
    cy.contains("Add New User", { timeout: 5000 }).should("be.visible");

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Add New User").should("not.exist");
  });
});