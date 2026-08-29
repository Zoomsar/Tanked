export class Timer {
    /**
     * @param {HTMLDivElement} element
     */
    constructor(element) {
        this.element = element;
        this.intervalId = null;
        this.secondsRemaining = 0;
    }

    setTime(time) {
        this.element.textContent = `⏱ ${time}`;
        this.element.hidden = false;
    }

    startCountdown(totalSeconds = 180) {
        this.stopCountdown();
        this.secondsRemaining = totalSeconds;
        this.updateDisplay();

        this.intervalId = setInterval(() => {
            this.secondsRemaining--;
            this.updateDisplay();

            if (this.secondsRemaining <= 0) {
                this.stopCountdown();
            }
        }, 1000);
    }

    stopCountdown() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    updateDisplay() {
        const minutes = Math.floor(this.secondsRemaining / 60);
        const seconds = this.secondsRemaining % 60;
        const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
        this.setTime(formatted);
    }
}
