import { RoutePaths } from '../../../src/shared/appLinks/RoutePaths';

describe('Auth Registration', () => {
    const localHost = Cypress.env('LOCAL_HOST');

    const submitRegistrationForm = () => {
        cy.get('input[name="username"]')
            .closest('form')
            .submit();
    };

    beforeEach(() => {
        cy.visit(`${localHost}${RoutePaths.auth_register}`);
    });

    it('should validate username requirements', () => {
        cy.get('input[name="username"]').type('user!#');

        submitRegistrationForm();

        cy.contains('Username can only contain letters and numbers').should('be.visible');

        cy.get('input[name="username"]').clear().type('us');

        submitRegistrationForm();

        cy.contains('Username must be at least 3 characters long').should('be.visible');

        cy.get('input[name="username"]').clear().type('a'.repeat(16));

        submitRegistrationForm();

        cy.contains('Username must be at most 15 characters long').should('be.visible');
    });

    it('should validate password length requirements', () => {
        cy.get('input[name="password"]').type('123');

        submitRegistrationForm();

        cy.contains('Password must be at least 5 characters long').should('be.visible');

        cy.get('input[name="password"]').clear().type('a'.repeat(31));

        submitRegistrationForm();

        cy.contains('Password must be at most 30 characters long').should('be.visible');
    });

    it('should validate that passwords match', () => {
        cy.get('input[name="password"]').type('validPassword123');
        cy.get('input[name="repeatPassword"]').type('differentPassword123');

        submitRegistrationForm();

        cy.contains('Passwords must match').should('be.visible');
    });

    // TODO: Review these legacy tests. The registration form no longer contains
    // the "name" or "backpackCapacity" fields.
    // it('should validate name requirements', () => {
    //     cy.get('input[name="name"]').clear();

    //     submitRegistrationForm();

    //     cy.contains('Name must be at least 3 characters long').should('be.visible');
    // });

    // it('should validate that backpack capacity is a number', () => {
    //     cy.get('input[name="backpackCapacity"]').type('twenty');

    //     submitRegistrationForm();

    //     cy.contains('backpackCapacity must be a `number` type').should('be.visible');
    // });
});
