import { AuthModal } from "../ui/AuthModal.js";
import { register } from "../api/authApi.js";

export class AuthController {
    constructor(authModal, authButton) {
        this.authModal = /** @type {AuthModal} */ (authModal);
        this.authButton = /** @type {HTMLButtonElement} */ (authButton);

        this.currentUser = this.getCurrentUser();

        this.authButton.addEventListener("click", () => {
            this.authModal.show();
        });

        this.authModal.onRegister((userData) => {
            this.handleRegister(userData);
        });

        this.updateAuthButtonText();
    }

    async handleRegister(userData) {
        try {
            const result = await register(userData);

            console.log("Registered user:", result.user);
            this.authModal.close();
        } catch (error) {
            console.error("Registration failed:", error);
        }
    }

    getCurrentUser() {
        return null;
    }

    updateAuthButtonText() {
        this.authButton.textContent = this.currentUser ? "logout" : "login";
    }
}
