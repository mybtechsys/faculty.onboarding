describe("Add Program", () => {
  beforeEach(() => {
    cy.login("admin", "admin123");
  });

  it("should successfully add a new program", () => {
    // Generate test data
    const timestamp = Date.now();
    const program = {
      shortName: `TST${timestamp.toString().slice(-6)}`,
      name: `Test Program ${timestamp}`,
    };

    // Navigate to programs page
    cy.visit("/dashboard/programs");

    // Wait for page to fully load
    cy.get("body").should("not.contain", "Loading...");
    cy.wait(2000); // Give more time for page to render

    // Look for Programs heading
    cy.get("h1, h2, h3").contains("Programs").should("be.visible");

    // Try multiple approaches to find the Add Program button
    cy.get("body").then($body => {
      // First try the test id
      if ($body.find('[data-testid="add-program-button"]').length > 0) {
        cy.get('[data-testid="add-program-button"]')
          .should("be.visible")
          .click();
      }
      // Try button with "Add" text
      else if ($body.find("button").filter(':contains("Add")').length > 0) {
        cy.get("button").contains("Add").should("be.visible").click();
      }
      // Try button with "New" text
      else if ($body.find("button").filter(':contains("New")').length > 0) {
        cy.get("button").contains("New").should("be.visible").click();
      }
      // Try any button with plus icon or add-related class
      else {
        cy.get('button, [role="button"]')
          .contains(/Add|New|Create|\+/)
          .first()
          .should("be.visible")
          .click();
      }
    });

    cy.contains("Add New Program", { timeout: 10000 }).should("be.visible");

    // Fill form with better waits
    cy.get("label")
      .contains("Office (Institute)")
      .parent()
      .find('button[role="combobox"]', { timeout: 5000 })
      .should("not.contain", "Loading")
      .click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    cy.get('input[name="shortName"]', { timeout: 5000 })
      .should("be.visible")
      .type(program.shortName);
    cy.get('input[name="name"]', { timeout: 5000 })
      .should("be.visible")
      .type(program.name);

    cy.get("label")
      .contains("Focal Person (Program Director)")
      .parent()
      .find('button[role="combobox"]', { timeout: 5000 })
      .should("not.contain", "Loading")
      .click();
    cy.get('[role="option"]', { timeout: 5000 }).first().click();

    // Submit and verify
    cy.get('[data-testid="dialog-add-program-button"]')
      .should("be.visible")
      .click();
    cy.contains("Program added successfully", { timeout: 10000 }).should(
      "be.visible"
    );

    // Wait for table refresh and verify program appears
    cy.wait(2000);
    cy.contains(program.shortName, { timeout: 5000 }).should("be.visible");
  });
});
