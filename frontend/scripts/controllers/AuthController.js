import { AuthModal } from "../ui/AuthModal.js";
import { register, login, logout } from "../api/authApi.js";
import { validateRegister, validateLogin } from "../authValidation.js";

export class AuthController {
    constructor(authModal, authButton) {
        this.authModal = /** @type {AuthModal} */ (authModal);
        this.authButton = /** @type {HTMLButtonElement} */ (authButton);

        this.currentUser = this.getCurrentUser();

        this.authButton.addEventListener("click", async () => {
            if (this.currentUser) {
                await this.handleLogout();
                return;
            }

            this.authModal.show();
        });

        this.authModal.onRegister((userData) => {
            this.handleRegister(userData);
        });

        this.authModal.onLogin((credentials) => {
            this.handleLogin(credentials);
        });

        this.updateAuthButtonText();
    }

    async handleRegister(userData) {
        this.authModal.clearError();

        const error = validateRegister(userData);

        if (error) {
            this.authModal.showError(error);
            return;
        }

        try {
            const result = await register(userData);

            console.log("Registered user:", result.user);
            this.authModal.close();
        } catch (error) {
            this.authModal.showError(error.message);
            console.error("Registration failed:", error);
        }
    }

    async handleLogin(credentials) {
        this.authModal.clearError();

        const error = validateLogin(credentials);

        if (error) {
            this.authModal.showError(error);
            return;
        }

        try {
            const result = await login(credentials);

            this.currentUser = result.user;
            this.updateAuthButtonText();
            this.authModal.close();
        } catch (error) {
            this.authModal.showError(error.message);
            console.error("Login failed:", error);
        }
    }

    async handleLogout() {
        try {
            await logout();

            this.currentUser = null;
            this.updateAuthButtonText();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    getCurrentUser() {
        return null;
    }

    updateAuthButtonText() {
        this.authButton.textContent = this.currentUser ? "logout" : "login";
    }
}
