export class Timer {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;

        this.time = this.setTime("02:30");
    }

    setTime(time) {
        this.element.textContent = `⏱ ${time}`;
        this.element.hidden = false;
    }
}
