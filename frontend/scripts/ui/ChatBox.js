export class ChatBox {
    /**
     * @param {HTMLElement} element
     */
    constructor(element) {
        this.element = element;

        this.connected = element.querySelector(".connected");
        this.chatHistory = element.querySelector(".chat-history");
        this.messageInput = /** @type {HTMLInputElement} */ (
            element.querySelector('.chat-input input[type="text"]')
        );
        this.sendButton = element.querySelector('[data-action="send"]');
        this.minimizeButton = element.querySelector('[data-action="minimize"]');
        this.users = element.querySelector(".users");
    }

    onSend(callback) {
        this.sendButton.addEventListener("click", () => {
            callback(this.messageInput.value);
        });
    }

    addMessage(message) {
        const messageElement = document.createElement("div");
        messageElement.textContent = message;

        this.chatHistory.append(messageElement);
    }

    setConnectedCount(count) {
        this.connected.textContent = `Connected: ${count} users`;
    }

    renderUsers(users) {
        this.users.replaceChildren();

        users.forEach((user) => {
            const userElement = document.createElement("div");
            userElement.textContent = user.name;

            this.users.append(userElement);
        });
    }

    clearInput() {
        this.messageInput.value = "";
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }

    onMinimize(callback) {
        this.minimizeButton.addEventListener("click", callback);
    }
}
