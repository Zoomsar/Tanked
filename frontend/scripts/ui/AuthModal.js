export class AuthModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.identifierLabel = element.querySelector(
            '[data-role="identifier-label"]',
        );

        this.identifierInput = /** @type {HTMLInputElement} */ (
            element.querySelector('[data-role="identifier-input"]')
        );

        this.submitButton = element.querySelector('[data-role="auth-submit"]');

        this.loginTab = element.querySelector('[data-action="show-login"]');

        this.registerTab = element.querySelector(
            '[data-action="show-register"]',
        );

        this.emailInput = /** @type {HTMLInputElement} */ (
            element.querySelector('input[name="email"]')
        );

        this.form = /** @type {HTMLFormElement} */ (
            element.querySelector("#auth-form")
        );

        this.closeButton = element.querySelector('[data-action="close-auth"]');
        this.showRegisterButton = element.querySelector(
            '[data-action="show-register"]',
        );
        this.showLoginButton = element.querySelector(
            '[data-action="show-login"]',
        );

        this.errorMessage = element.querySelector(`[data-role="auth-error"]`);

        if (
            !(this.closeButton instanceof HTMLButtonElement) ||
            !(this.showRegisterButton instanceof HTMLButtonElement) ||
            !(this.showLoginButton instanceof HTMLButtonElement) ||
            !(this.errorMessage instanceof HTMLDivElement)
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
        this.clearError();
        this.element.showModal();
    }

    close() {
        this.clearError();
        this.element.close();
    }

    showLogin() {
        this.clearError();

        this.element.classList.remove("register-mode");

        this.loginTab.classList.add("active");
        this.registerTab.classList.remove("active");

        this.identifierLabel.textContent = "Username or email";
        this.identifierInput.name = "identifier";
        this.identifierInput.placeholder = "Enter username or email";

        this.emailInput.required = false;

        this.submitButton.textContent = "Login";
    }

    showRegister() {
        this.clearError();

        this.element.classList.add("register-mode");

        this.loginTab.classList.remove("active");
        this.registerTab.classList.add("active");

        this.identifierLabel.textContent = "Username";
        this.identifierInput.name = "username";
        this.identifierInput.placeholder = "Choose username";

        this.emailInput.required = true;

        this.submitButton.textContent = "Register";
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.hidden = false;
    }

    clearError() {
        this.errorMessage.textContent = "";
        this.errorMessage.hidden = true;
    }

    onLogin(callback) {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();

            if (this.element.classList.contains("register-mode")) {
                return;
            }

            const formData = new FormData(this.form);

            callback({
                identifier: formData.get("identifier"),
                password: formData.get("password"),
            });
        });
    }

    onRegister(callback) {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();

            if (!this.element.classList.contains("register-mode")) {
                return;
            }

            const formData = new FormData(this.form);

            callback({
                username: formData.get("username"),
                email: formData.get("email"),
                password: formData.get("password"),
            });
        });
    }
}
