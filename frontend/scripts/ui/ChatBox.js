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
        messageElement.classList.add("chat-message");

        const meta = document.createElement("div");
        meta.classList.add("chat-message-meta");
        meta.textContent = `[${message.time}] ${message.user}:`;

        const text = document.createElement("div");
        text.classList.add("chat-message-text");
        text.textContent = message.text;

        messageElement.append(meta, text);
        this.chatHistory.append(messageElement);
        this.scrollToBottom();
    }

    addSystemMessage(message) {
        const messageElement = document.createElement("div");
        messageElement.classList.add("chat-message");

        const meta = document.createElement("div");
        meta.classList.add("chat-message-meta");
        meta.textContent = `[${message.time}] System:`;

        const text = document.createElement("div");
        text.classList.add("chat-message-text");

        const user = document.createElement("span");
        user.classList.add(
            message.action === "left"
                ? "chat-message-user-danger"
                : "chat-message-user",
        );
        user.textContent = message.user;

        text.append("User ", user, ` ${message.action}`);

        messageElement.append(meta, text);
        this.chatHistory.append(messageElement);
        this.scrollToBottom();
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

    scrollToBottom() {
        this.chatHistory.scrollTo({
            top: this.chatHistory.scrollHeight,
            behavior: "smooth",
        });
    }
}
