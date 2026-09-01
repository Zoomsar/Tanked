export class LoopingSound {
    /**
     * @param {string} source
     * @param {{
     *   volume?: number,
     *   crossfadeSeconds?: number,
     *   startOffsetSeconds?: number
     * }} [options]
     */
    constructor(source, options = {}) {
        this.source = source;
        this.volume = options.volume ?? 1;
        this.crossfadeSeconds = options.crossfadeSeconds ?? 0.75;
        this.startOffsetSeconds = options.startOffsetSeconds ?? 0;

        /** @type {AudioContext | null} */
        this.audioContext = null;
        /** @type {Promise<AudioBuffer> | null} */
        this.bufferPromise = null;
        /** @type {Set<AudioBufferSourceNode>} */
        this.activeSources = new Set();
        /** @type {GainNode | null} */
        this.outputGain = null;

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

            this.outputGain = this.audioContext.createGain();
            this.outputGain.gain.value = 1;
            this.outputGain.connect(this.audioContext.destination);

            const startTime = this.audioContext.currentTime + 0.03;
            const startOffset = Math.min(
                Math.max(this.startOffsetSeconds, 0),
                Math.max(buffer.duration - 0.001, 0),
            );

            if (startOffset > 0) {
                const remainingDuration = buffer.duration - startOffset;
                const crossfade = Math.min(
                    this.crossfadeSeconds,
                    remainingDuration / 2,
                );

                this.scheduleSource(
                    buffer,
                    startTime,
                    crossfade,
                    startOffset,
                );
                this.nextStartTime =
                    startTime + remainingDuration - crossfade;
            } else {
                this.nextStartTime = startTime;
            }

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
     * @param {number} [offset]
     */
    scheduleSource(buffer, startTime, crossfade, offset = 0) {
        if (!this.audioContext || !this.outputGain) {
            return;
        }

        const source = this.audioContext.createBufferSource();
        const gain = this.audioContext.createGain();
        const endTime = startTime + buffer.duration - offset;

        source.buffer = buffer;
        source.connect(gain);
        gain.connect(this.outputGain);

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

        source.start(startTime, offset);
        source.stop(endTime);
    }

    /** @param {number} [fadeSeconds] */
    stop(fadeSeconds = 0.3) {
        this.isPlaying = false;

        if (this.schedulerId !== null) {
            window.clearInterval(this.schedulerId);
            this.schedulerId = null;
        }

        if (!this.audioContext || !this.outputGain) {
            return;
        }

        const outputGain = this.outputGain;
        const now = this.audioContext.currentTime;
        const fadeEndTime = now + Math.max(fadeSeconds, 0);

        outputGain.gain.cancelScheduledValues(now);
        outputGain.gain.setValueAtTime(outputGain.gain.value, now);
        outputGain.gain.linearRampToValueAtTime(0, fadeEndTime);

        for (const source of this.activeSources) {
            source.stop(fadeEndTime);
        }

        window.setTimeout(
            () => outputGain.disconnect(),
            Math.max(fadeSeconds, 0) * 1000 + 50,
        );

        this.outputGain = null;
    }

    async toggle() {
        if (this.isPlaying) {
            this.stop();
            return false;
        }

        return this.play();
    }
}
