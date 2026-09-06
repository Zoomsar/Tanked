export class LoopingSound {
    /**
     * @param {string} source
     * @param {{volume?: number, startOffsetSeconds?: number}} [options]
     */
    constructor(source, options = {}) {
        this.source = source;
        this.volume = options.volume ?? 1;
        this.startOffsetSeconds = options.startOffsetSeconds ?? 0;

        /** @type {AudioContext | null} */
        this.audioContext = null;
        /** @type {Promise<AudioBuffer> | null} */
        this.bufferPromise = null;
        /** @type {AudioBufferSourceNode | null} */
        this.activeSource = null;
        /** @type {GainNode | null} */
        this.outputGain = null;

        this.isPlaying = false;
        this.masterVolume = 1;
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

    setMasterVolume(masterVolume) {
        this.masterVolume = Math.max(0, Math.min(1, masterVolume));
        this.applyGain(this.volume * this.masterVolume, 0.015);
    }

    async play() {
        if (this.isPlaying) {
            return true;
        }

        this.isPlaying = true;
        this.audioContext ??= new AudioContext();

        try {
            await this.audioContext.resume();

            if (this.activeSource && this.outputGain) {
                this.applyGain(this.volume * this.masterVolume, 0.015);
                return true;
            }

            const buffer = await this.loadBuffer();

            if (!this.isPlaying) {
                return false;
            }

            const source = this.audioContext.createBufferSource();
            const gain = this.audioContext.createGain();
            const startTime = this.audioContext.currentTime + 0.03;
            const startOffset = Math.min(
                Math.max(this.startOffsetSeconds, 0),
                Math.max(buffer.duration - 0.001, 0),
            );

            source.buffer = buffer;
            source.loop = true;
            source.loopStart = 0;
            source.loopEnd = buffer.duration;
            source.connect(gain);
            gain.connect(this.audioContext.destination);

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.setTargetAtTime(
                this.volume * this.masterVolume,
                startTime,
                0.015,
            );

            source.addEventListener("ended", () => {
                source.disconnect();
                gain.disconnect();

                if (this.activeSource === source) {
                    this.activeSource = null;
                    this.outputGain = null;
                    this.isPlaying = false;
                }
            });

            this.activeSource = source;
            this.outputGain = gain;
            source.start(startTime, startOffset);

            return true;
        } catch (error) {
            this.isPlaying = false;
            throw error;
        }
    }

    /**
     * @param {number} target
     * @param {number} timeConstant
     */
    applyGain(target, timeConstant) {
        if (!this.audioContext || !this.outputGain) {
            return;
        }

        const now = this.audioContext.currentTime;
        const gain = this.outputGain.gain;
        const currentValue = gain.value;

        gain.cancelScheduledValues(now);
        gain.setValueAtTime(currentValue, now);
        gain.setTargetAtTime(target, now, Math.max(timeConstant, 0.001));
    }

    /** @param {number} [fadeSeconds] */
    stop(fadeSeconds = 0.3) {
        this.isPlaying = false;

        if (!this.activeSource || !this.outputGain || !this.audioContext) {
            return;
        }

        const now = this.audioContext.currentTime;
        const fadeDuration = Math.max(fadeSeconds, 0);
        const source = this.activeSource;

        this.applyGain(0, Math.max(fadeDuration / 5, 0.001));

        source.stop(now + fadeDuration);
    }
}
