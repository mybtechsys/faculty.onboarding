describe("Edit Faculty Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully edit an existing faculty member", () => {
    // Generate random test data for initial faculty
    const timestamp = Date.now();
    const originalFaculty = {
      name: `Dr. OriginalFaculty${timestamp}`,
      email: `original${timestamp}@rsr.com`,
      citation: `Original Citation ${timestamp}`,
    };

    // Updated faculty data
    const updatedFaculty = {
      name: `Dr. UpdatedFaculty${timestamp}`,
      email: `updated${timestamp}@rsr.com`,
      citation: `Updated Citation ${timestamp}`,
    };

    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.url().should("include", "/dashboard/faculty");
    
    // Verify faculty page loaded
    cy.contains("Faculty Management").should("be.visible");
    cy.wait(1000);

    // First, add a faculty member to edit
    cy.get("button").contains("Add Faculty").should("be.visible").click();
    cy.contains("Add New Faculty Member", { timeout: 10000 }).should("be.visible");

    // Fill out the form to create initial faculty
    cy.get('input[name="name"]', { timeout: 5000 }).clear().type(originalFaculty.name);
    cy.get('input[name="email"]', { timeout: 5000 }).clear().type(originalFaculty.email);
    cy.get('input[name="citation"]', { timeout: 5000 }).clear().type(originalFaculty.citation);

    // Select required dropdowns
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]', { timeout: 5000 }).click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    cy.get('label').contains("Type").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Full-time", { timeout: 3000 }).click();

    cy.get('label').contains("Designation").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Faculty", { timeout: 3000 }).click();

    cy.get('label').contains("Degree Level").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Doctorate Degree", { timeout: 3000 }).click();

    cy.get('label').contains("Reports To").parent().find('button[role="combobox"]', { timeout: 5000 }).click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    // Submit the form to create faculty
    cy.get('button[type="submit"]').contains("Add Faculty").should("be.visible").click();

    // Wait for success and dialog to close
    cy.contains("Faculty member created successfully", { timeout: 10000 }).should("be.visible");
    cy.contains("Add New Faculty Member").should("not.exist");

    // Wait for table to refresh
    cy.wait(2000);

    // Verify the faculty member appears in the table
    cy.contains(originalFaculty.name, { timeout: 5000 }).should("be.visible");

    // Now edit the faculty member
    // Find the row containing the faculty member and click the actions menu
    cy.contains('tr', originalFaculty.name).within(() => {
      // Find the dropdown menu button (MoreHorizontal icon)
      cy.get('button[role="button"]').last().click();
    });

    // Click the Edit option from the dropdown menu
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit Faculty dialog opened
    cy.contains("Edit Faculty Member", { timeout: 10000 }).should("be.visible");
    cy.contains("Update the details for this faculty member", { timeout: 5000 }).should("be.visible");

    // Verify the form is pre-populated with existing data
    cy.get('input[name="name"]').should("have.value", originalFaculty.name);
    cy.get('input[name="email"]').should("have.value", originalFaculty.email);
    cy.get('input[name="citation"]').should("have.value", originalFaculty.citation);

    // Update the form fields
    cy.get('input[name="name"]', { timeout: 5000 }).clear().type(updatedFaculty.name);
    cy.get('input[name="email"]', { timeout: 5000 }).clear().type(updatedFaculty.email);
    cy.get('input[name="citation"]', { timeout: 5000 }).clear().type(updatedFaculty.citation);

    // Change the faculty type to Part-time
    cy.get('label').contains("Type").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Part-time", { timeout: 3000 }).click();

    // Change designation to Program Director
    cy.get('label').contains("Designation").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Program Director", { timeout: 3000 }).click();

    // Submit the updated form
    cy.get('button[type="submit"]').contains("Save Changes").should("be.visible").click();

    // Verify success message
    cy.contains("Faculty member updated successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Edit Faculty Member").should("not.exist");

    // Wait for table to refresh
    cy.wait(2000);

    // Verify the updated faculty member appears in the table with new data
    cy.contains(updatedFaculty.name, { timeout: 5000 }).should("be.visible");
    cy.contains(updatedFaculty.email, { timeout: 5000 }).should("be.visible");

    // Verify the original data is no longer visible
    cy.contains(originalFaculty.name).should("not.exist");
    cy.contains(originalFaculty.email).should("not.exist");
  });

  it("should show validation errors when editing with invalid data", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.wait(1000);

    // Assume there's at least one faculty member in the table
    // Find the first faculty row and open actions menu
    cy.get('tbody tr').first().within(() => {
      cy.get('button[role="button"]').last().click();
    });

    // Click Edit
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit dialog opened
    cy.contains("Edit Faculty Member", { timeout: 5000 }).should("be.visible");

    // Clear required fields to trigger validation
    cy.get('input[name="name"]').clear();
    cy.get('input[name="email"]').clear();
    cy.get('input[name="citation"]').clear();

    // Try to submit with invalid data
    cy.get('button[type="submit"]').contains("Save Changes").click();

    // Verify validation errors appear
    cy.contains("Name must be at least 3 characters").should("be.visible");
    cy.contains("Invalid email address").should("be.visible");
    cy.contains("Citation is required").should("be.visible");
  });

  it("should allow cancelling the edit faculty dialog", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.wait(1000);

    // Find the first faculty row and open actions menu
    cy.get('tbody tr').first().within(() => {
      cy.get('button[role="button"]').last().click();
    });

    // Click Edit
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit dialog is open
    cy.contains("Edit Faculty Member", { timeout: 5000 }).should("be.visible");

    // Make some changes
    cy.get('input[name="name"]').clear().type("Changed Name");

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Edit Faculty Member").should("not.exist");

    // Verify changes were not saved (table should not show "Changed Name")
    cy.contains("Changed Name").should("not.exist");
  });

  it("should handle dropdown updates properly during edit", () => {
    // Navigate to faculty page
    cy.visit("/dashboard/faculty");
    cy.wait(1000);

    // Find the first faculty row and open actions menu
    cy.get('tbody tr').first().within(() => {
      cy.get('button[role="button"]').last().click();
    });

    // Click Edit
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit dialog opened
    cy.contains("Edit Faculty Member", { timeout: 5000 }).should("be.visible");

    // Test changing different dropdown values
    // Change Institute
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]', { timeout: 5000 }).click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    // Change Type
    cy.get('label').contains("Type").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Guest Lecturer", { timeout: 3000 }).click();

    // Change Designation
    cy.get('label').contains("Designation").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Dean", { timeout: 3000 }).click();

    // Change Degree Level
    cy.get('label').contains("Degree Level").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Master's Degree", { timeout: 3000 }).click();

    // Change Status
    cy.get('label').contains("Status").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Inactive", { timeout: 3000 }).click();

    // Cancel to avoid saving changes
    cy.get("button").contains("Cancel").click();
  });

  it("should preserve other fields when editing specific fields", () => {
    // Generate test data
    const timestamp = Date.now();
    const testFaculty = {
      name: `Dr. TestEdit${timestamp}`,
      email: `testedit${timestamp}@rsr.com`,
      citation: `Test Edit Citation ${timestamp}`,
    };

    // Navigate to faculty page and add a test faculty
    cy.visit("/dashboard/faculty");
    cy.wait(1000);

    // Add a faculty member first
    cy.get("button").contains("Add Faculty").click();
    cy.contains("Add New Faculty Member", { timeout: 5000 }).should("be.visible");

    // Create test faculty
    cy.get('input[name="name"]').type(testFaculty.name);
    cy.get('input[name="email"]').type(testFaculty.email);
    cy.get('input[name="citation"]').type(testFaculty.citation);

    // Select required fields
    cy.get('label').contains("Primary Institute").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    cy.get('label').contains("Type").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Full-time").click();

    cy.get('label').contains("Designation").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Faculty").click(); 

    cy.get('label').contains("Degree Level").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').contains("Doctorate Degree").click();

    cy.get('label').contains("Reports To").parent().find('button[role="combobox"]').click();
    cy.get('[role="option"]').first().click();

    // Submit
    cy.get('button[type="submit"]').contains("Add Faculty").click();
    cy.contains("Faculty member created successfully", { timeout: 10000 }).should("be.visible");
    cy.wait(2000);

    // Now edit only the name
    cy.contains('tr', testFaculty.name).within(() => {
      cy.get('button[role="button"]').last().click();
    });

    cy.get('[role="menuitem"]').contains("Edit").click();
    cy.contains("Edit Faculty Member", { timeout: 5000 }).should("be.visible");

    // Only change the name
    const updatedName = `Dr. UpdatedName${timestamp}`;
    cy.get('input[name="name"]').clear().type(updatedName);

    // Verify other fields are still populated
    cy.get('input[name="email"]').should("have.value", testFaculty.email);
    cy.get('input[name="citation"]').should("have.value", testFaculty.citation);

    // Save changes
    cy.get('button[type="submit"]').contains("Save Changes").click();
    cy.contains("Faculty member updated successfully", { timeout: 10000 }).should("be.visible");
    cy.wait(2000);

    // Verify only name changed, email preserved
    cy.contains(updatedName).should("be.visible");
    cy.contains(testFaculty.email).should("be.visible");
    cy.contains(testFaculty.name).should("not.exist");
  });
});