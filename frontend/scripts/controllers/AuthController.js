import { AuthModal } from "../ui/AuthModal.js";
import { register, login, logout, getCurrentUser } from "../api/authApi.js";
import { validateRegister, validateLogin } from "../authValidation.js";

export class AuthController {
    constructor(authModal, authButton, socketClient) {
        this.authModal = /** @type {AuthModal} */ (authModal);
        this.authButton = /** @type {HTMLButtonElement} */ (authButton);
        this.socketClient = socketClient;

        this.socketClient.onConnectError((error) => {
            this.authModal.show();
            this.authModal.showError(
                `Could not connect to the game server: ${error.message}`,
            );
        });

        this.currentUser = null;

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

        this.restoreSession();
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

            this.currentUser = result.user;
            this.socketClient.connect();
            this.updateAuthButtonText();
            this.authModal.hide();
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
            this.socketClient.connect();
            this.updateAuthButtonText();
            this.authModal.hide();
        } catch (error) {
            this.authModal.showError(error.message);
            console.error("Login failed:", error);
        }
    }

    async handleLogout() {
        try {
            await logout();

            this.socketClient.disconnect();
            this.currentUser = null;
            this.updateAuthButtonText();
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    async restoreSession() {
        try {
            this.currentUser = await getCurrentUser();

            if (this.currentUser) {
                this.socketClient.connect();
            }

            this.updateAuthButtonText();
        } catch (error) {
            console.error("Could not restore session:", error);
        }
    }

    updateAuthButtonText() {
        this.authButton.textContent = this.currentUser ? "logout" : "login";
    }

    isLoggedIn() {
        return Boolean(this.currentUser);
    }
}
