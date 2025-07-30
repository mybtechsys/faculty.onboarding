describe("Edit Program", () => {
  beforeEach(() => {
    cy.login("admin", "admin123");
  });

  it("should successfully edit an existing program", () => {
    // Generate test data
    const timestamp = Date.now();
    const updatedProgram = {
      shortName: `EDT${timestamp.toString().slice(-6)}`,
      name: `Edited Program ${timestamp}`,
    };

    // Navigate to programs page
    cy.visit("/dashboard/programs");
    cy.contains("Programs").should("be.visible");

    // Wait for table to load
    cy.get("body").should("not.contain", "Loading...");
    cy.wait(2000);
    cy.get("table tbody tr", { timeout: 10000 }).should(
      "have.length.at.least",
      1
    );

    // Click Actions button (dropdown trigger)
    cy.get("table tbody tr")
      .first()
      .within(() => {
        cy.get("button").last().click(); // Opens dropdown
      });

    // Wait for dropdown content to finish transitioning
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Update form fields
    cy.get("label")
      .contains("Office (Institute)")
      .parent()
      .find('button[role="combobox"]')
      .click();
    cy.get('[role="option"]').first().click();

    cy.get('input[name="shortName"]').clear().type(updatedProgram.shortName);
    cy.get('input[name="name"]').clear().type(updatedProgram.name);

    cy.get("label")
      .contains("Focal Person (Program Director)")
      .parent()
      .find('button[role="combobox"]')
      .click();
    cy.get('[role="option"]').first().click();

    // Submit changes
    cy.get('button[type="submit"]').contains("Save Changes").click();

    // Verify success
    cy.contains("Program updated successfully", { timeout: 10000 }).should(
      "be.visible"
    );
    cy.wait(2000);
    cy.contains(updatedProgram.shortName, { timeout: 5000 }).should(
      "be.visible"
    );
  });
});
