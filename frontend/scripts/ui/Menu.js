export class Menu {
    constructor(element) {
        this.element = element;
        this.element.classList.add("menu");
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }
}
