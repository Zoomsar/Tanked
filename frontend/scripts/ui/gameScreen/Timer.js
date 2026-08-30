export class Timer {
    /**
     * @param {HTMLDivElement} element
     * @param {HTMLDivElement} [overlayElement]
     */
    constructor(element, overlayElement) {
        this.element = element;
        this.overlayElement = overlayElement;
        this.intervalId = null;
        this.secondsRemaining = 0;
    }

    setTime(time) {
        this.element.textContent = `⏱ ${time}`;
        this.element.hidden = false;
    }

    startCountdown(
        totalSeconds = 180,
        onStart,
        onCountdownComplete,
        onGameEnd,
    ) {
        this.stopCountdown();
        onStart?.(); // Disable inputs

        let preGameSeconds = 5;
        if (this.overlayElement) {
            this.overlayElement.hidden = false;
            const numberEl =
                this.overlayElement.querySelector(".countdown-number");
            if (numberEl) numberEl.textContent = String(preGameSeconds);
        }

        this.intervalId = setInterval(() => {
            preGameSeconds--;

            if (preGameSeconds > 0) {
                if (this.overlayElement) {
                    const numberEl =
                        this.overlayElement.querySelector(".countdown-number");
                    if (numberEl) numberEl.textContent = String(preGameSeconds);
                }
            } else {
                this.stopCountdown();
                if (this.overlayElement) {
                    this.overlayElement.hidden = true;
                }
                onCountdownComplete?.(); // Enable inputs
                this.runGameTimer(totalSeconds, onGameEnd);
            }
        }, 1000);
    }

    triggerGameOver(onGameEnd) {
        this.stopCountdown();
        if (this.overlayElement) {
            const numberEl =
                this.overlayElement.querySelector(".countdown-number");
            if (numberEl) numberEl.textContent = "Game over";
            this.overlayElement.hidden = false;
        }
        onGameEnd?.();
    }

    runGameTimer(totalSeconds, onGameEnd) {
        this.secondsRemaining = totalSeconds;
        this.updateDisplay();

        this.intervalId = setInterval(() => {
            this.secondsRemaining--;
            this.updateDisplay();

            if (this.secondsRemaining <= 0) {
                this.triggerGameOver(onGameEnd);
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
