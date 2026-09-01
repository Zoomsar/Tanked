export class LoopingSound {
    /**
     * @param {string} source
     * @param {{volume?: number, crossfadeSeconds?: number}} [options]
     */
    constructor(source, options = {}) {
        this.source = source;
        this.volume = options.volume ?? 1;
        this.crossfadeSeconds = options.crossfadeSeconds ?? 0.75;

        /** @type {AudioContext | null} */
        this.audioContext = null;
        /** @type {Promise<AudioBuffer> | null} */
        this.bufferPromise = null;
        /** @type {Set<AudioBufferSourceNode>} */
        this.activeSources = new Set();

        this.isPlaying = false;
        this.nextStartTime = 0;
        this.schedulerId = null;
    }

    async loadBuffer() {
        if (!this.audioContext) {
            throw new Error("Audio context is not initialized");
        }

        this.bufferPromise ??= fetch(this.source)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Could not load sound: ${this.source}`);
                }

                return response.arrayBuffer();
            })
            .then((data) => this.audioContext.decodeAudioData(data));

        return this.bufferPromise;
    }

    async play() {
        if (this.isPlaying) {
            return true;
        }

        this.isPlaying = true;
        this.audioContext ??= new AudioContext();

        try {
            await this.audioContext.resume();
            const buffer = await this.loadBuffer();

            if (!this.isPlaying) {
                return false;
            }

            this.nextStartTime = this.audioContext.currentTime + 0.03;
            this.scheduleSources(buffer);
            this.schedulerId = window.setInterval(() => {
                this.scheduleSources(buffer);
            }, 100);

            return true;
        } catch (error) {
            this.isPlaying = false;
            throw error;
        }
    }

    /** @param {AudioBuffer} buffer */
    scheduleSources(buffer) {
        if (!this.audioContext || !this.isPlaying) {
            return;
        }

        const crossfade = Math.min(this.crossfadeSeconds, buffer.duration / 2);
        const sourceInterval = buffer.duration - crossfade;
        const scheduleUntil = this.audioContext.currentTime + 1;

        while (this.nextStartTime < scheduleUntil) {
            this.scheduleSource(buffer, this.nextStartTime, crossfade);
            this.nextStartTime += sourceInterval;
        }
    }

    /**
     * @param {AudioBuffer} buffer
     * @param {number} startTime
     * @param {number} crossfade
     */
    scheduleSource(buffer, startTime, crossfade) {
        if (!this.audioContext) {
            return;
        }

        const source = this.audioContext.createBufferSource();
        const gain = this.audioContext.createGain();
        const endTime = startTime + buffer.duration;

        source.buffer = buffer;
        source.connect(gain);
        gain.connect(this.audioContext.destination);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(this.volume, startTime + crossfade);
        gain.gain.setValueAtTime(this.volume, endTime - crossfade);
        gain.gain.linearRampToValueAtTime(0, endTime);

        this.activeSources.add(source);
        source.addEventListener("ended", () => {
            this.activeSources.delete(source);
            source.disconnect();
            gain.disconnect();
        });

        source.start(startTime);
        source.stop(endTime);
    }

    stop() {
        this.isPlaying = false;

        if (this.schedulerId !== null) {
            window.clearInterval(this.schedulerId);
            this.schedulerId = null;
        }

        for (const source of this.activeSources) {
            source.stop();
        }

        this.activeSources.clear();
    }

    async toggle() {
        if (this.isPlaying) {
            this.stop();
            return false;
        }

        return this.play();
    }
}
