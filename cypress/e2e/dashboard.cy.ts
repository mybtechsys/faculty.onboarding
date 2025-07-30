describe('Dashboard Navigation', () => {
  beforeEach(() => {
    cy.fixture('users').then((users) => {
      cy.login(users.testUser.email, users.testUser.password)
    })
  })

  it('should display dashboard page', () => {
    cy.url().should('include', '/dashboard')
    cy.contains('Dashboard').should('be.visible')
  })

  it('should navigate to faculty management', () => {
    cy.contains('Faculty').click()
    cy.url().should('include', '/dashboard/faculty')
    cy.contains('Faculty Management').should('be.visible')
  })

  it('should navigate to schedule management', () => {
    cy.contains('Schedule').click()
    cy.url().should('include', '/dashboard/schedule')
    cy.contains('Schedule Management').should('be.visible')
  })

  it('should navigate to courses management', () => {
    cy.contains('Courses').click()
    cy.url().should('include', '/dashboard/courses')
    cy.contains('Course Management').should('be.visible')
  })

  it('should navigate to subjects management', () => {
    cy.contains('Subjects').click()
    cy.url().should('include', '/dashboard/subjects')
    cy.contains('Subject Management').should('be.visible')
  })

  it('should navigate to rooms management', () => {
    cy.contains('Rooms').click()
    cy.url().should('include', '/dashboard/rooms')
    cy.contains('Room Management').should('be.visible')
  })

  it('should navigate to sections management', () => {
    cy.contains('Sections').click()
    cy.url().should('include', '/dashboard/sections')
    cy.contains('Section Management').should('be.visible')
  })

  it('should display user profile information', () => {
    cy.get('[data-testid="user-menu"]').click()
    cy.contains('Profile').should('be.visible')
    cy.contains('Settings').should('be.visible')
    cy.contains('Logout').should('be.visible')
  })
})