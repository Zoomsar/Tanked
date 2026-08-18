export class AuthModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.loginView = element.querySelector("#login-view");
        this.registerView = element.querySelector("#register-view");

        this.loginForm = /** @type {HTMLFormElement} */ (
            element.querySelector("#login-form")
        );
        this.registerForm = /** @type {HTMLFormElement} */ (
            element.querySelector("#register-form")
        );

        this.closeButton = element.querySelector('[data-action="close-auth"]');
        this.showRegisterButton = element.querySelector(
            '[data-action="show-register"]',
        );
        this.showLoginButton = element.querySelector(
            '[data-action="show-login"]',
        );

        if (
            !(this.loginView instanceof HTMLElement) ||
            !(this.registerView instanceof HTMLElement) ||
            !(this.closeButton instanceof HTMLButtonElement) ||
            !(this.showRegisterButton instanceof HTMLButtonElement) ||
            !(this.showLoginButton instanceof HTMLButtonElement)
        ) {
            throw new Error("Auth modal elements not found");
        }

        this.showRegisterButton.addEventListener("click", () => {
            this.showRegister();
        });

        this.showLoginButton.addEventListener("click", () => {
            this.showLogin();
        });

        this.closeButton.addEventListener("click", () => {
            this.close();
        });
    }

    show() {
        this.element.showModal();
    }

    close() {
        this.element.close();
    }

    showLogin() {
        this.loginView.hidden = false;
        this.registerView.hidden = true;
    }

    showRegister() {
        this.loginView.hidden = true;
        this.registerView.hidden = false;
    }

    onLogin(callback) {
        this.loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const formData = new FormData(this.loginForm);

            callback({
                identifier: formData.get("identifier"),
                password: formData.get("password"),
            });
        });
    }

    onRegister(callback) {
        this.registerForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const formData = new FormData(this.registerForm);

            callback({
                username: formData.get("username"),
                email: formData.get("email"),
                password: formData.get("password"),
            });
        });
    }

    getAuthMode() {
        return this.loginView.hidden ? "register" : "login"
    }
}
