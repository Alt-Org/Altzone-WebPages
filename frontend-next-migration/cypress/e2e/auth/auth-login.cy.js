import {RoutePaths} from "../../../src/shared/appLinks/RoutePaths";

describe('Auth Login', () => {
    const localHost = Cypress.env('LOCAL_HOST');

    const submitLoginForm = () => {
        cy.get('input[name="username"]')
            .closest('form')
            .submit();
    };

    beforeEach(() => {
        cy.visit(`${localHost}${RoutePaths.auth_login}`);
    });

    it('should validate that username contains only letters and numbers', () => {
        cy.get('input[name="username"]').type('!@#$%^');
        cy.get('input[name="password"]').type('validPassword123');

        submitLoginForm();

        cy.contains('Username can only contain letters and numbers').should('be.visible');
    });

    it('should validate that username is at least 3 characters long', () => {
        cy.get('input[name="username"]').type('a'.repeat(2));
        cy.get('input[name="password"]').type('validPassword123');

        submitLoginForm();

        cy.contains('Username must be at least 3 characters long').should('be.visible');
    });

    it('should validate that username is at most 15 characters long', () => {
        cy.get('input[name="username"]').type('a'.repeat(16));
        cy.get('input[name="password"]').type('validPassword123');

        submitLoginForm();

        cy.contains('Username must be at most 15 characters long').should('be.visible');
    });

    it('should validate that password is at most 30 characters long', () => {
        cy.get('input[name="username"]').type('validUsername');
        cy.get('input[name="password"]').type('a'.repeat(31));

        submitLoginForm();

        cy.contains('Password must be at most 30 characters long').should('be.visible');
    });

    it('should validate that password is at least 5 characters long', () => {
        cy.get('input[name="username"]').type('validUsername');
        cy.get('input[name="password"]').type('1234');

        submitLoginForm();

        cy.contains('Password must be at least 5 characters long').should('be.visible');
    });

    it('should show a required error when username is cleared', () => {
        cy.get('input[name="username"]').type('validUsername');
        cy.get('input[name="password"]').type('validPassword123');

        submitLoginForm();

        cy.get('input[name="username"]').clear();

        submitLoginForm();

        cy.contains('Enter your username').should('be.visible');
    });

});
