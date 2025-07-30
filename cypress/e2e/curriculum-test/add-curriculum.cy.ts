describe("Edit Curriculum Flow", () => {
  beforeEach(() => {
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
    // Click the actions dropdown button (MoreHorizontal icon button)
    cy.get("table tbody tr")
      .first()
      .find('button[class*="h-8 w-8 p-0"]') // The MoreHorizontal button has these classes
      .click();

    // Click Edit from the dropdown menu
    cy.get('[role="menuitem"]').contains("Edit").click();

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
