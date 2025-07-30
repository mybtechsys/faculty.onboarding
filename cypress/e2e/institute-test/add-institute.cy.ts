describe("Add Institute Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully add a new institute", () => {
    // Generate random test data
    const timestamp = Date.now();
    const randomInstitute = {
      shortName: `TST${timestamp.toString().slice(-6)}`, // Keep within 10 character limit
      name: `Test Institute ${timestamp}`,
      location: `Test City ${timestamp}`,
    };

    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    cy.url().should("include", "/dashboard/institutes");
    
    // Verify institutes page loaded
    cy.contains("Institutes").should("be.visible");
    cy.contains("Manage your educational institutes and their details.").should("be.visible");

    // Wait for any loading to complete and ensure the table/page is ready
    cy.get("body").should("not.contain", "Loading...");
    
    // Wait a moment for React Query to finish loading
    cy.wait(1000);

    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();

    // Verify Add Institute dialog opened with increased timeout
    cy.contains("Add New Institute", { timeout: 10000 }).should("be.visible");
    cy.contains("Enter the details for the new educational institute", { timeout: 5000 }).should("be.visible");

    // Fill out the form fields with better error handling
    cy.get('input[name="shortName"]', { timeout: 5000 }).should("be.visible").clear().type(randomInstitute.shortName);
    cy.get('input[name="name"]', { timeout: 5000 }).should("be.visible").clear().type(randomInstitute.name);
    cy.get('input[name="location"]', { timeout: 5000 }).should("be.visible").clear().type(randomInstitute.location);

    // Verify Status is set to Active (should be default)
    cy.get('label').contains("Status").parent().find('button[role="combobox"]').should("contain", "Active");

    // Submit the form
    cy.get('button[type="submit"]').contains("Add Institute").should("be.visible").click();

    // Verify success message with timeout
    cy.contains("Institute added successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Add New Institute").should("not.exist");

    // Wait for the table to refresh and show the new institute
    cy.wait(2000);

    // Verify institute appears in the table
    cy.contains(randomInstitute.shortName, { timeout: 5000 }).should("be.visible");
    cy.contains(randomInstitute.name, { timeout: 5000 }).should("be.visible");
    cy.contains(randomInstitute.location, { timeout: 5000 }).should("be.visible");
  });

  it("should show validation errors for invalid form data", () => {
    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    
    // Wait for page to load
    cy.contains("Institutes").should("be.visible");
    cy.wait(1000);
    
    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Add New Institute", { timeout: 5000 }).should("be.visible");

    // Try to submit empty form
    cy.get('button[type="submit"]').contains("Add Institute").click();

    // Verify validation errors appear
    cy.contains("Short name must be at least 2 characters").should("be.visible");
    cy.contains("Name must be at least 3 characters").should("be.visible");
    cy.contains("Location must be at least 3 characters").should("be.visible");
  });

  it("should show validation error for short name that's too long", () => {
    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    cy.wait(1000);
    
    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();
    cy.contains("Add New Institute", { timeout: 5000 }).should("be.visible");

    // Fill shortName with more than 10 characters
    cy.get('input[name="shortName"]').type("ThisIsWayTooLong");
    
    // Fill other required fields with valid data
    cy.get('input[name="name"]').type("Valid Institute Name");
    cy.get('input[name="location"]').type("Valid Location");

    // Try to submit
    cy.get('button[type="submit"]').contains("Add Institute").click();

    // Verify validation error for shortName
    cy.contains("Short name must be at most 10 characters").should("be.visible");
  });

  it("should allow cancelling the add institute dialog", () => {
    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    
    // Wait for page to load
    cy.contains("Institutes").should("be.visible");
    cy.wait(1000);
    
    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();

    // Verify dialog is open
    cy.contains("Add New Institute", { timeout: 5000 }).should("be.visible");

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Add New Institute").should("not.exist");
  });

  it("should successfully add institute with inactive status", () => {
    // Generate random test data
    const timestamp = Date.now();
    const randomInstitute = {
      shortName: `INA${timestamp.toString().slice(-6)}`, // Keep within 10 character limit
      name: `Inactive Institute ${timestamp}`,
      location: `Inactive City ${timestamp}`,
    };

    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    cy.wait(1000);
    
    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();
    cy.contains("Add New Institute", { timeout: 5000 }).should("be.visible");

    // Fill out the form fields
    cy.get('input[name="shortName"]').type(randomInstitute.shortName);
    cy.get('input[name="name"]').type(randomInstitute.name);
    cy.get('input[name="location"]').type(randomInstitute.location);

    // Change status to Inactive
    cy.get('label').contains("Status").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Inactive", { timeout: 3000 }).click();

    // Submit the form
    cy.get('button[type="submit"]').contains("Add Institute").click();

    // Verify success message
    cy.contains("Institute added successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Add New Institute").should("not.exist");

    // Wait for the table to refresh
    cy.wait(2000);

    // Verify institute appears in the table
    cy.contains(randomInstitute.shortName, { timeout: 5000 }).should("be.visible");
    cy.contains(randomInstitute.name, { timeout: 5000 }).should("be.visible");
  });

  it("should handle form field interactions correctly", () => {
    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    cy.wait(1000);
    
    // Click Add Institute button
    cy.get("button").contains("Add Institute").should("be.visible").click();
    cy.contains("Add New Institute", { timeout: 5000 }).should("be.visible");

    // Test that all form fields are present and interactive
    cy.get('input[name="shortName"]').should("be.visible").should("not.be.disabled");
    cy.get('input[name="name"]').should("be.visible").should("not.be.disabled");
    cy.get('input[name="location"]').should("be.visible").should("not.be.disabled");
    cy.get('label').contains("Status").parent().find('button[role="combobox"]').should("be.visible").should("not.be.disabled");

    // Test placeholders are present
    cy.get('input[name="shortName"]').should("have.attr", "placeholder", "MIT");
    cy.get('input[name="name"]').should("have.attr", "placeholder", "Massachusetts Institute of Technology");
    cy.get('input[name="location"]').should("have.attr", "placeholder", "Cambridge, MA");

    // Test status dropdown has both options
    cy.get('label').contains("Status").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Active").should("be.visible");
    cy.get('[role="option"]').contains("Inactive").should("be.visible");
    
    // Close dropdown by clicking elsewhere
    cy.get("body").click();

    // Cancel to close dialog
    cy.get("button").contains("Cancel").click();
  });
});