describe("Edit Curriculum Flow", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
    cy.login("admin", "admin123");
    cy.visit("/dashboard/curriculum");

    // Wait for page to be ready and ensure sidebar is not covering content
    cy.get('[data-sidebar="sidebar"]').should("be.visible");
    cy.contains("Curriculum").should("be.visible");
    cy.get("table tbody tr").should("exist");

    // Wait a bit for any animations/transitions to complete
    cy.wait(1000);
  });

  it("should successfully edit an existing curriculum", () => {
    // Scroll to ensure the table is fully visible and not covered by sidebar
    cy.get("table").scrollIntoView();

    // Find and click the actions dropdown button with better error handling
    cy.get("table tbody tr")
      .first()
      .within(() => {
        // Look for the last button (actions button) and force click to bypass coverage issues
        cy.get("button").last().click({ force: true });
      });

    // Alternative approach if the above doesn't work - target the dropdown trigger more specifically
    // cy.get("table tbody tr").first().find('[data-testid*="action"], [aria-haspopup="true"], button:contains("⋮")').click({ force: true });

    // Wait for and click Edit option
    cy.get("body").then($body => {
      // Check for different possible menu containers
      if ($body.find('[role="menu"]').length > 0) {
        cy.get('[role="menu"]').contains("Edit").click({ force: true });
      } else if ($body.find('[role="menuitem"]').length > 0) {
        cy.get('[role="menuitem"]').contains("Edit").click({ force: true });
      } else {
        // Fallback for dropdown options
        cy.contains("Edit").click({ force: true });
      }
    });

    // Wait for edit dialog
    cy.get('[role="dialog"]')
      .should("be.visible")
      .within(() => {
        cy.contains("Edit Curriculum").should("be.visible");

        // Update Program field
        cy.contains("Program").parent().find('[role="combobox"]').click();

        cy.get('[role="listbox"] [role="option"]').first().click();

        // Update Effectivity field
        cy.contains("Effectivity").parent().find('[role="combobox"]').click();

        cy.get('[role="listbox"] [role="option"]').first().click();

        // Update Status field
        cy.contains("Status").parent().find('[role="combobox"]').click();

        cy.get('[role="listbox"] [role="option"]').contains("Active").click();

        // Submit form
        cy.get('button[type="submit"]').contains("Save Changes").click();
      });

    // Verify success
    cy.contains("Curriculum updated successfully", { timeout: 15000 }).should(
      "be.visible"
    );

    cy.get('[role="dialog"]').should("not.exist");
  });
});
