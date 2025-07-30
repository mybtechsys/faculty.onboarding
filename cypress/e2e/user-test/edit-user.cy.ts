describe("Edit User Flow", () => {
  beforeEach(() => {
    // Login as admin before each test
    cy.login("admin", "admin123");
  });

  it("should successfully edit an existing user", () => {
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

    // Find the first user row with an actions button and click it
    cy.get("table tbody tr").first().within(() => {
      // Click the actions dropdown button (three dots / MoreHorizontal icon)
      cy.get("button").last().click(); // The actions button is typically the last button in the row
    });

    // Click Edit from the dropdown menu
    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify Edit User dialog opened with increased timeout
    cy.contains("Edit User", { timeout: 10000 }).should("be.visible");
    cy.contains("Update the details for this system user", { timeout: 5000 }).should("be.visible");

    // Generate random test data for editing
    const timestamp = Date.now();
    const updatedUser = {
      username: `editeduser${timestamp}`,
      email: `editeduser${timestamp}@rsr.com`,
      firstName: `EditedFirst${timestamp}`,
      lastName: `EditedLast${timestamp}`,
      code: `EDIT${timestamp}`,
      position: `EditedPosition${timestamp}`,
      institute: `EditedInstitute${timestamp}`
    };

    // Update the form fields (note: ID field should be disabled)
    // Username
    cy.get('input[name="username"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.username);
    
    // Email
    cy.get('input[name="email"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.email);
    
    // First Name
    cy.get('input[name="firstName"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.firstName);
    
    // Last Name
    cy.get('input[name="lastName"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.lastName);
    
    // Code
    cy.get('input[name="code"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.code);
    
    // Position
    cy.get('input[name="position"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.position);
    
    // Institute
    cy.get('input[name="institute"]', { timeout: 5000 }).should("be.visible").clear().type(updatedUser.institute);

    // Update role to STAFF (change from current role)
    cy.get('label').contains("Role").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Staff", { timeout: 3000 }).click();

    // Set status to Active
    cy.get('label').contains("Status").parent().find('button[role="combobox"]', { timeout: 3000 }).click();
    cy.get('[role="option"]').contains("Active", { timeout: 3000 }).click();

    // Submit the form with more specific selector
    cy.get('button[type="submit"]').contains("Save Changes").should("be.visible").click();

    // Verify success message with timeout
    cy.contains("User updated successfully", { timeout: 10000 }).should("be.visible");

    // Verify dialog closed
    cy.contains("Edit User").should("not.exist");

    // Wait for the table to refresh and show the updated user
    cy.wait(2000);

    // Verify updated user appears in the table
    cy.contains(updatedUser.username, { timeout: 5000 }).should("be.visible");
    cy.contains(updatedUser.email, { timeout: 5000 }).should("be.visible");
  });

  it("should show validation errors for invalid edit data", () => {
    // Navigate to users page
    cy.visit("/dashboard/users");
    
    // Wait for page to load
    cy.contains("User Management").should("be.visible");
    cy.wait(1000);
    
    // Find the first user and open edit dialog
    cy.get("table tbody tr").first().within(() => {
      cy.get("button").last().click(); // Click the actions dropdown button
    });

    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify dialog opened
    cy.contains("Edit User", { timeout: 5000 }).should("be.visible");

    // Clear required fields to trigger validation
    cy.get('input[name="username"]', { timeout: 5000 }).should("be.visible").clear();
    cy.get('input[name="email"]', { timeout: 5000 }).should("be.visible").clear();
    cy.get('input[name="firstName"]', { timeout: 5000 }).should("be.visible").clear();
    cy.get('input[name="lastName"]', { timeout: 5000 }).should("be.visible").clear();

    // Try to submit with invalid data
    cy.get('button[type="submit"]').contains("Save Changes").click();

    // Verify validation errors appear
    cy.contains("Username must be at least 3 characters").should("be.visible");
    cy.contains("Invalid email address").should("be.visible");
    cy.contains("First name is required").should("be.visible");
    cy.contains("Last name is required").should("be.visible");
  });

  it("should allow cancelling the edit user dialog", () => {
    // Navigate to users page
    cy.visit("/dashboard/users");
    
    // Wait for page to load
    cy.contains("User Management").should("be.visible");
    cy.wait(1000);
    
    // Find the first user and open edit dialog
    cy.get("table tbody tr").first().within(() => {
      cy.get("button").last().click(); // Click the actions dropdown button
    });

    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify dialog is open
    cy.contains("Edit User", { timeout: 5000 }).should("be.visible");

    // Click Cancel button
    cy.get("button").contains("Cancel").should("be.visible").click();

    // Verify dialog is closed
    cy.contains("Edit User").should("not.exist");
  });

  it("should preserve original data when dialog is opened", () => {
    // Navigate to users page
    cy.visit("/dashboard/users");
    
    // Wait for page to load
    cy.contains("User Management").should("be.visible");
    cy.wait(1000);

    // Store original user data from the table
    let originalUsername;
    let originalEmail;

    cy.get("table tbody tr").first().within(() => {
      // Get the username and email from the table
      cy.get("td").eq(1).invoke("text").then((username) => {
        originalUsername = username.trim();
      });
      cy.get("td").eq(2).invoke("text").then((email) => {
        originalEmail = email.trim();
      });
      
      // Open the edit dialog
      cy.get("button").last().click(); // Click the actions dropdown button
    });

    cy.get('[role="menuitem"]').contains("Edit").should("be.visible").click();

    // Verify dialog opened and contains the original data
    cy.contains("Edit User", { timeout: 5000 }).should("be.visible");

    // Verify form is pre-filled with original data
    cy.get('input[name="username"]').should("have.value", originalUsername);
    cy.get('input[name="email"]').should("have.value", originalEmail);
    
    // Verify ID field is disabled
    cy.get('input[name="id"]').should("be.disabled");
  });
});