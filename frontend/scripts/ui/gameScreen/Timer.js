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

    /**
     * @param {number} [totalSeconds]
     * @param {() => void} [onStart]
     * @param {() => void} [onCountdownComplete]
     * @param {(seconds: number) => void} [onCountdownTick]
     * @param {number} [gameEndsAt]
     */
    startCountdown(
        totalSeconds = 180,
        onStart,
        onCountdownComplete,
        onCountdownTick,
        gameEndsAt,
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
        onCountdownTick?.(preGameSeconds);

        this.intervalId = setInterval(() => {
            preGameSeconds--;

            if (preGameSeconds > 0) {
                if (this.overlayElement) {
                    const numberEl =
                        this.overlayElement.querySelector(".countdown-number");
                    if (numberEl) numberEl.textContent = String(preGameSeconds);
                }
                onCountdownTick?.(preGameSeconds);
            } else {
                this.stopCountdown();
                if (this.overlayElement) {
                    this.overlayElement.hidden = true;
                }
                onCountdownComplete?.(); // Enable inputs
                this.runGameTimerUntil(
                    gameEndsAt ?? Date.now() + totalSeconds * 1000,
                );
            }
        }, 1000);
    }

    runGameTimerUntil(gameEndsAt) {
        this.stopCountdown();

        const updateTimer = () => {
            const millisecondsRemaining = Math.max(0, gameEndsAt - Date.now());
            const secondsRemaining = Math.ceil(millisecondsRemaining / 1000);

            this.secondsRemaining = secondsRemaining;
            this.updateDisplay();

            if (millisecondsRemaining <= 0) {
                this.stopCountdown();
            }
        };

        updateTimer();
        this.intervalId = setInterval(updateTimer, 250);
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
