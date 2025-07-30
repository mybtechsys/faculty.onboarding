describe("Edit Institute Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully edit an existing institute", () => {
    // Navigate to institutes page
    cy.visit("/dashboard/institutes");
    cy.url().should("include", "/dashboard/institutes");
    
    // Verify institutes page loaded
    cy.contains("Institutes").should("be.visible");
    cy.contains("Manage your educational institutes and their details.").should("be.visible");

    // Wait for any loading to complete and ensure the table/page is ready
    cy.get("body").should("not.contain", "Loading...");
    
    // Wait a moment for React Query to finish loading
    cy.wait(2000);

    // Find the first institute row with an actions button and click it
    cy.get("table tbody tr").first().within(() => {
      // Click the actions dropdown button (three dots / MoreHorizontal icon)
      cy.get("button").last().click(); // The actions button is typically the last button in the row
    });

    // Click Edit from the dropdown menu
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit Institute dialog opened with increased timeout
    cy.contains("Edit Institute", { timeout: 10000 }).should("be.visible");
    cy.contains("Update the details for this educational institute", { timeout: 5000 }).should("be.visible");

    // Generate random test data for editing
    const timestamp = Date.now();
    const updatedInstitute = {
      shortName: `EDT${timestamp.toString().slice(-6)}`, // Keep within 10 character limit
      name: `Edited Institute ${timestamp}`,
      location: `Edited City ${timestamp}`,
    };

    // Update the form fields (note: ID field should be disabled)
    cy.get('input[name="shortName"]', { timeout: 5000 }).should("be.visible").clear().type(updatedInstitute.shortName);
    cy.get('input[name="name"]', { timeout: 5000 }).should("be.visible").clear().type(updatedInstitute.name);
    cy.get('input[name="location"]', { timeout: 5000 }).should("be.visible").clear().type(updatedInstitute.location);

    // Change status to Inactive
    cy.get('label').contains("Status").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Inactive", { timeout: 3000 }).click();

    // Submit the form
    cy.get('button[type="submit"]').contains("Save Changes").should("be.visible").click();

    // Verify success message with timeout
    cy.contains("Institute updated successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Edit Institute").should("not.exist");

    // Wait for the table to refresh and show the updated institute
    cy.wait(2000);

    // Verify updated institute appears in the table
    cy.contains(updatedInstitute.shortName, { timeout: 5000 }).should("be.visible");
    cy.contains(updatedInstitute.name, { timeout: 5000 }).should("be.visible");
    cy.contains(updatedInstitute.location, { timeout: 5000 }).should("be.visible");
  });
});