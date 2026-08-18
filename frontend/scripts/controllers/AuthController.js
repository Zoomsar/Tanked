import { AuthModal } from "../ui/AuthModal.js";

export class AuthController {
    constructor(authModal, authButton) {
        this.authModal = /** @type {AuthModal} */ (authModal);
        this.authButton = /** @type {HTMLButtonElement} */ (authButton);

        this.currentUser = this.getCurrentUser();

        this.authButton.addEventListener("click", () => {
            this.authModal.show();
        });

        this.updateAuthButtonText();
    }

    getCurrentUser() {
        return null;
    }

    updateAuthButtonText() {
        this.authButton.textContent = this.currentUser ? "logout" : "login";
    }
}
