describe("Add Course Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");

    // Additional wait to ensure login is fully complete before starting course tests
    cy.wait(2000);

    // Verify we're on dashboard and auth state is stable
    cy.url().should("include", "/dashboard");
    cy.get("body").should("not.contain", "Loading...");
  });

  it("should successfully add a new course", () => {
    // Generate random test data
    const timestamp = Date.now();
    const randomCourse = {
      curriculumSearch: "Computer Science",
      subjectSearch: "Programming",
      courseType: "Common Courses",
    };

    // Navigate to courses page
    cy.visit("/dashboard/courses");
    cy.url().should("include", "/dashboard/courses");

    // Verify courses page loaded
    cy.contains("Courses").should("be.visible");

    // Wait for any loading to complete and ensure the table/page is ready
    cy.get("body").should("not.contain", "Loading...");

    // Extended wait for React Query to finish loading and page to stabilize
    cy.wait(3000);

    // Click Add Course button
    cy.get("button")
      .contains("Add Course")
      .should("be.visible")
      .should("not.be.disabled")
      .click();

    // Verify Add Course dialog opened with increased timeout
    cy.contains("Add New Course", { timeout: 15000 }).should("be.visible");
    cy.contains("Create a new course by filling in the details below", {
      timeout: 10000,
    }).should("be.visible");

    // Wait for dialog to fully initialize
    cy.wait(2000);

    // Fill curriculum field (autocomplete) - Better approach with error handling
    cy.get("label")
      .contains("Curriculum")
      .parent()
      .find("input", { timeout: 10000 })
      .should("be.visible")
      .should("not.be.disabled")
      .should("be.enabled")
      .clear()
      .type(randomCourse.curriculumSearch);

    // Wait for autocomplete options to load and select first option
    cy.get('[role="option"]', { timeout: 15000 })
      .should("be.visible")
      .first()
      .click();

    // Wait for the curriculum selection to process
    cy.wait(1000);

    // Fill subject field (autocomplete) - Better approach with error handling
    cy.get("label")
      .contains("Subject")
      .parent()
      .find("input", { timeout: 10000 })
      .should("be.visible")
      .should("not.be.disabled")
      .should("be.enabled")
      .clear()
      .type(randomCourse.subjectSearch);

    // Wait for autocomplete options to load and select first option
    cy.get('[role="option"]', { timeout: 15000 })
      .should("be.visible")
      .first()
      .click();

    // Wait for the subject selection to process
    cy.wait(1000);

    // Select course type from dropdown - Better approach with error handling
    cy.get("label")
      .contains("Course Type")
      .parent()
      .find('button[role="combobox"]', { timeout: 10000 })
      .should("be.visible")
      .should("not.be.disabled")
      .should("be.enabled")
      .click();

    cy.get('[role="option"]')
      .contains(randomCourse.courseType, { timeout: 10000 })
      .should("be.visible")
      .click();

    // Verify Status is set to Active (should be default)
    cy.get("label")
      .contains("Status")
      .parent()
      .find('button[role="combobox"]')
      .should("be.visible")
      .should("not.be.disabled")
      .should("contain", "Active");

    // Ensure all fields are filled before submitting - Updated validation using label approach
    cy.get("label")
      .contains("Curriculum")
      .parent()
      .find("input")
      .should("not.have.value", "");
    cy.get("label")
      .contains("Subject")
      .parent()
      .find("input")
      .should("not.have.value", "");

    // Submit the form with more specific selector and validation
    cy.get('button[type="submit"]')
      .contains("Add Course")
      .should("be.visible")
      .should("not.be.disabled")
      .should("be.enabled")
      .click();

    // Verify success message with extended timeout
    cy.contains("Course added successfully", { timeout: 20000 }).should(
      "be.visible"
    );

    // Verify dialog closed
    cy.contains("Add New Course").should("not.exist");

    // Wait for the table to refresh and show the new course
    cy.wait(3000);
    cy.get("body").should("not.contain", "Loading...");

    // Verify course appears in the table (search for the course type)
    cy.get("table", { timeout: 15000 }).should("be.visible");
    cy.contains(randomCourse.courseType, { timeout: 10000 }).should(
      "be.visible"
    );

    // Verify the curriculum and subject also appear
    cy.contains(randomCourse.curriculumSearch).should("be.visible");
    cy.contains(randomCourse.subjectSearch).should("be.visible");
  });

  it("should show validation errors for empty form", () => {
    // Navigate to courses page
    cy.visit("/dashboard/courses");

    // Wait for page to load
    cy.contains("Courses").should("be.visible");
    cy.wait(2000);

    // Click Add Course button
    cy.get("button").contains("Add Course").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Add New Course", { timeout: 10000 }).should("be.visible");

    // Wait for form to initialize
    cy.wait(1000);

    // Try to submit empty form
    cy.get('button[type="submit"]')
      .contains("Add Course")
      .should("be.enabled")
      .click();

    // Verify validation errors appear (adjust error messages as needed)
    cy.contains("Curriculum is required").should("be.visible");
    cy.contains("Subject is required").should("be.visible");
    cy.contains("Course type is required").should("be.visible");
  });

  it("should allow cancelling the add course dialog", () => {
    // Navigate to courses page
    cy.visit("/dashboard/courses");

    // Wait for page to load
    cy.contains("Courses").should("be.visible");
    cy.wait(2000);

    // Click Add Course button
    cy.get("button").contains("Add Course").should("be.visible").click();

    // Verify dialog is open
    cy.contains("Add New Course", { timeout: 10000 }).should("be.visible");

    // Wait for dialog to fully load
    cy.wait(1000);

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Add New Course").should("not.exist");
  });

  it("should handle form field interactions correctly", () => {
    // Navigate to courses page
    cy.visit("/dashboard/courses");
    cy.wait(2000);

    // Click Add Course button
    cy.get("button").contains("Add Course").should("be.visible").click();
    cy.contains("Add New Course", { timeout: 10000 }).should("be.visible");

    // Wait for form to fully initialize
    cy.wait(1500);

    // Test that all form fields are present and interactive using label approach
    cy.get("label")
      .contains("Curriculum")
      .parent()
      .find("input")
      .should("be.visible")
      .should("not.be.disabled");
    cy.get("label")
      .contains("Subject")
      .parent()
      .find("input")
      .should("be.visible")
      .should("not.be.disabled");
    cy.get("label")
      .contains("Course Type")
      .parent()
      .find('button[role="combobox"]')
      .should("be.visible")
      .should("not.be.disabled");
    cy.get("label")
      .contains("Status")
      .parent()
      .find('button[role="combobox"]')
      .should("be.visible")
      .should("not.be.disabled");

    // Test status dropdown has both options
    cy.get("label")
      .contains("Status")
      .parent()
      .find('button[role="combobox"]')
      .click();
    cy.get('[role="option"]').contains("Active").should("be.visible");
    cy.get('[role="option"]').contains("Inactive").should("be.visible");

    // Close dropdown by clicking elsewhere or escape
    cy.get("body").click();

    // Cancel to close dialog
    cy.get("button").contains("Cancel").click();
  });
});
