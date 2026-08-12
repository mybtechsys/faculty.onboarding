/**
 * Regression cover for the semester filter on schedule views.
 *
 * The bug: the view endpoint treated academic year as taking priority over semester, so opening
 * the 2nd semester view of AY 2025-2026 also returned every 1st semester class of that year. The
 * assertions below are deliberately at the network layer - what matters is that the semester
 * reaches the API and narrows the result, not how the grid happens to render it.
 */

describe("Schedule view - semester filter", () => {
  beforeEach(() => {
    cy.fixture("users").then((users) => {
      cy.login(users.adminUser.email, users.adminUser.password);
    });

    cy.intercept("GET", "**/api/schedules/view/faculty/**").as("facultyScheduleView");
  });

  /** Open the first faculty in the list; the detail page is what renders the filter. */
  const openFirstFaculty = () => {
    cy.visit("/dashboard/faculty");
    cy.get("table tbody tr", { timeout: 10000 }).should("have.length.greaterThan", 0);
    cy.get("table tbody tr").first().click();
    cy.url().should("match", /\/dashboard\/faculty\/[^/]+$/);
  };

  /** Radix renders the options in a portal, so the listbox is queried from the document root. */
  const chooseSemester = (label: string) => {
    cy.get('[data-testid="semester-filter"]').click();
    cy.get('[role="option"]').contains(label).click();
  };

  it("defaults to All Semesters and sends no semester param", () => {
    openFirstFaculty();

    cy.wait("@facultyScheduleView").then(({ request }) => {
      // "ALL" is a UI-only sentinel - it must never be sent, Semester.valueOf("ALL") would 500.
      expect(request.url).to.not.include("semester=");
    });

    cy.get('[data-testid="semester-filter"]').should("contain.text", "All Semesters");
  });

  it("sends the selected semester to the API", () => {
    openFirstFaculty();
    cy.wait("@facultyScheduleView");

    chooseSemester("Second Semester");

    cy.wait("@facultyScheduleView").then(({ request }) => {
      expect(request.url).to.include("semester=SECOND_SEMESTER");
    });
  });

  it("keeps the academic year applied alongside the semester", () => {
    openFirstFaculty();
    cy.wait("@facultyScheduleView");

    chooseSemester("First Semester");

    // Both filters must survive together. Before the fix the backend dropped the semester whenever
    // an academic year was present, which is exactly what produced the mixed-semester view.
    cy.wait("@facultyScheduleView").then(({ request }) => {
      expect(request.url).to.include("semester=FIRST_SEMESTER");
      expect(request.url).to.include("academicYear=");
    });
  });

  it("narrows the result set when a semester is picked", () => {
    openFirstFaculty();

    cy.wait("@facultyScheduleView").then(({ response }) => {
      const allSemesters = response?.body?.data?.metadata?.totalClasses ?? 0;

      chooseSemester("First Semester");

      cy.wait("@facultyScheduleView").then((filtered) => {
        const firstSemester = filtered.response?.body?.data?.metadata?.totalClasses ?? 0;

        // A single semester can never hold more classes than the whole year. Equal is legitimate
        // when the faculty only teaches in one semester, so this is <=, not <.
        expect(firstSemester).to.be.at.most(allSemesters);
      });
    });
  });

  it("returns to the unfiltered view when All Semesters is reselected", () => {
    openFirstFaculty();
    cy.wait("@facultyScheduleView");

    chooseSemester("Second Semester");
    cy.wait("@facultyScheduleView");

    chooseSemester("All Semesters");
    cy.wait("@facultyScheduleView").then(({ request }) => {
      expect(request.url).to.not.include("semester=");
    });
  });
});
