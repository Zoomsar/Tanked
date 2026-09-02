export class StatisticsModal {
    /**
     * @param {HTMLDialogElement} element
     */
    constructor(element) {
        this.element = element;

        this.content = element.querySelector(".statistic-content");
        this.closeButton = element.querySelector(
            `[data-action="close-statistic"]`,
        );
        this.resetButton = element.querySelector(
            `[data-action="reset-statistic"]`,
        );

        if (
            !(this.closeButton instanceof HTMLButtonElement) ||
            !(this.resetButton instanceof HTMLButtonElement) ||
            !(this.content instanceof HTMLDivElement)
        ) {
            throw new Error("Statistics modal elements not found");
        }
        this.statisticsFields = [
            { key: "totalKills", label: "Total kills", value: 0 },
            { key: "totalDeaths", label: "Total deaths", value: 0 },
            { key: "totalPlayed", label: "Total played", value: 0 },
            { key: "totalWins", label: "Total wins", value: 0 },
            { key: "totalDraws", label: "Total draws", value: 0 },
            { key: "totalLosses", label: "Total losses", value: 0 },
        ];

        this.closeButton.addEventListener("click", () => {
            this.hide();
        });
    }

    show() {
        this.renderStatistics();
        this.element.showModal();
    }

    hide() {
        this.element.close();
    }

    renderStatistics() {
        const fragment = document.createDocumentFragment();

        this.statisticsFields.forEach((field) => {
            const fieldElement = document.createElement("div");
            fieldElement.classList.add("statistic-field");
            fieldElement.innerHTML = `
                <span class="statistic-label">${field.label}:</span>
                <span class="statistic-value" data-key="${field.key}">${field.value}</span>
            `;

            fragment.appendChild(fieldElement);
        });

        this.content.replaceChildren(fragment);
    }

    /**
     * @param {{key: string, value: number}[]} statistics
     */
    updateStatistics(statistics) {
        statistics.forEach(({ key, value }) => {
            const field = this.statisticsFields.find(
                (field) => field.key === key,
            );

            if (field) {
                field.value = value;
            }
        });

        if (this.element.open) {
            this.renderStatistics();
        }
    }

    onReset(callback) {
        this.resetButton.addEventListener("click", callback);
    }
}
