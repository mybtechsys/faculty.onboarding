describe("Add Faculty Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully add a new faculty member", () => {
    // Generate random test data
    const timestamp = Date.now();
    const randomFaculty = {
      name: `Dr. TestFaculty${timestamp}`,
      email: `testfaculty${timestamp}@rsr.com`,
      citation: `Citation${timestamp}`,
    };

    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.url().should("include", "/dashboard/faculty");
    
    // Verify faculty page loaded
    cy.contains("Faculty Management").should("be.visible");
    cy.contains("Manage faculty members and their information").should("be.visible");

    // Wait for any loading to complete and ensure the table/page is ready
    cy.get("body").should("not.contain", "Loading...");
    
    // Wait a moment for React Query to finish loading
    cy.wait(1000);

    // Click Add Faculty button
    cy.get("button").contains("Add Faculty").should("be.visible").click();

    // Verify Add Faculty dialog opened with increased timeout
    cy.contains("Add New Faculty Member", { timeout: 10000 }).should("be.visible");
    cy.contains("Enter the details for the new faculty member", { timeout: 5000 }).should("be.visible");

    // Fill out the basic form fields with better error handling
    cy.get('input[name="name"]', { timeout: 5000 }).should("be.visible").clear().type(randomFaculty.name);
    cy.get('input[name="email"]', { timeout: 5000 }).should("be.visible").clear().type(randomFaculty.email);
    cy.get('input[name="citation"]', { timeout: 5000 }).should("be.visible").clear().type(randomFaculty.citation);

    // Select Primary Institute (first available option)
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]', { timeout: 5000 }).click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    // Select Faculty Type - Full-time (default should be selected, but let's be explicit)
    cy.get('label').contains("Type").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Full-time", { timeout: 3000 }).click();

    // Select Designation - Faculty
    cy.get('label').contains("Designation").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Faculty", { timeout: 3000 }).click();

    // Select Degree Level - Doctorate Degree (default should be selected)
    cy.get('label').contains("Degree Level").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Doctorate Degree", { timeout: 3000 }).click();

    // Select Reports To - First available Program Director
    cy.get('label').contains("Reports To").parent().find('button[role="combobox"]', { timeout: 5000 }).click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    // Verify Status is set to Active (should be default)
    cy.get('label').contains("Status").parent().find('button[role="combobox"]').should("contain", "Active");

    // Submit the form
    cy.get('button[type="submit"]').contains("Add Faculty").should("be.visible").click();

    // Verify success message with timeout
    cy.contains("Faculty member created successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Add New Faculty Member").should("not.exist");

    // Wait for the table to refresh and show the new faculty member
    cy.wait(2000);

    // Verify faculty member appears in the table
    cy.contains(randomFaculty.name, { timeout: 5000 }).should("be.visible");
    cy.contains(randomFaculty.email, { timeout: 5000 }).should("be.visible");
  });

  it("should show validation errors for invalid form data", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    
    // Wait for page to load
    cy.contains("Faculty Management").should("be.visible");
    cy.wait(1000);
    
    // Click Add Faculty button
    cy.get("button").contains("Add Faculty").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Add New Faculty Member", { timeout: 5000 }).should("be.visible");

    // Try to submit empty form
    cy.get('button[type="submit"]').contains("Add Faculty").click();

    // Verify validation errors appear
    cy.contains("Name must be at least 3 characters").should("be.visible");
    cy.contains("Invalid email address").should("be.visible");
    cy.contains("Citation is required").should("be.visible");
    cy.contains("Primary institute is required").should("be.visible");
    cy.contains("Reports to is required").should("be.visible");
  });

  it("should allow cancelling the add faculty dialog", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    
    // Wait for page to load
    cy.contains("Faculty Management").should("be.visible");
    cy.wait(1000);
    
    // Click Add Faculty button
    cy.get("button").contains("Add Faculty").should("be.visible").click();

    // Verify dialog is open
    cy.contains("Add New Faculty Member", { timeout: 5000 }).should("be.visible");

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Add New Faculty Member").should("not.exist");
  });

  it("should handle dropdown loading states properly", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    
    // Wait for page to load
    cy.contains("Faculty Management").should("be.visible");
    cy.wait(1000);
    
    // Click Add Faculty button
    cy.get("button").contains("Add Faculty").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Add New Faculty Member", { timeout: 5000 }).should("be.visible");

    // Verify that dropdowns can be opened (indicating data has loaded)
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]', { timeout: 10000 }).should("not.be.disabled");
    
    // Test that institute dropdown has options
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]', { timeout: 5000 }).should("have.length.greaterThan", 0);
    
    // Close dropdown by clicking somewhere else
    cy.get("body").click();
    
    // Test that Reports To dropdown has options
    cy.get('label').contains("Reports To").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]', { timeout: 5000 }).should("have.length.greaterThan", 0);
  });

  it("should fill form with different dropdown combinations", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.wait(1000);
    
    // Click Add Faculty button
    cy.get("button").contains("Add Faculty").should("be.visible").click();
    cy.contains("Add New Faculty Member", { timeout: 5000 }).should("be.visible");

    // Generate test data
    const timestamp = Date.now();
    const facultyData = {
      name: `Prof. TestFaculty${timestamp}`,
      email: `prof${timestamp}@rsr.com`,
      citation: `Prof Citation ${timestamp}`,
    };

    // Fill basic fields
    cy.get('input[name="name"]').type(facultyData.name);
    cy.get('input[name="email"]').type(facultyData.email);
    cy.get('input[name="citation"]').type(facultyData.citation);

    // Select different combinations
    // Type: Part-time
    cy.get('label').contains("Type").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Part-time").click();

    // Designation: Dean  
    cy.get('label').contains("Designation").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Dean").click();

    // Degree Level: Master's Degree
    cy.get('label').contains("Degree Level").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Master's Degree").click();

    // Select required dropdowns
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    cy.get('label').contains("Reports To").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    // Cancel to avoid actually creating the faculty member
    cy.get("button").contains("Cancel").click();
  });
});