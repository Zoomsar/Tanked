export class Menu {
    constructor(element) {
        this.element = element;
    }

    show() {
        this.element.hidden = false;
    }

    hide() {
        this.element.hidden = true;
    }
}
