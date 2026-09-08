/**
 * @typedef {Object} GameNotification
 * @property {string} playerName
 * @property {string} playerColor
 * @property {string} messageText
 * @property {number} timestamp
 */
export class GameNotifications {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        /**
         * @type {GameNotification[]}
         */
        this.messages = [];
    }
    /**
     * @param {GameNotification} message
     */
    addMessage(message) {
        this.messages.push(message);

        const messageElement = document.createElement("div");
        messageElement.classList.add("notification-message");

        const timestamp = document.createElement("span");
        timestamp.textContent = `[${new Date(message.timestamp).toLocaleTimeString("en-GB")}]`;

        const name = document.createElement("strong");
        name.textContent = ` ${message.playerName}: `;
        name.style.color = message.playerColor;

        const messageText = document.createElement("span");
        messageText.textContent = message.messageText;

        messageElement.replaceChildren(timestamp, name, messageText);

        this.element.appendChild(messageElement);

        setTimeout(() => {
            this.fadeMessage(messageElement);
        }, 10000);
    }

    fadeMessage(messageElement) {
        messageElement.addEventListener(
            "animationend",
            () => {
                messageElement.remove();
            },
            { once: true },
        );

        messageElement.classList.add("fade-out");
    }

    clear() {
        this.element.replaceChildren();
    }
}
