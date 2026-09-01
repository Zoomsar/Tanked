export class LoopingSound {
    /**
     * @param {string} source
     * @param {{volume?: number}} [options]
     */
    constructor(source, options = {}) {
        this.source = source;
        this.volume = options.volume ?? 1;

        /** @type {AudioContext | null} */
        this.audioContext = null;
        /** @type {Promise<AudioBuffer> | null} */
        this.bufferPromise = null;
        /** @type {AudioBufferSourceNode | null} */
        this.activeSource = null;

        this.isPlaying = false;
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

            const source = this.audioContext.createBufferSource();
            const gain = this.audioContext.createGain();

            source.buffer = buffer;
            source.loop = true;
            source.connect(gain);
            gain.connect(this.audioContext.destination);
            gain.gain.value = this.volume;

            source.addEventListener("ended", () => {
                source.disconnect();
                gain.disconnect();
            });

            this.activeSource = source;
            source.start();

            return true;
        } catch (error) {
            this.isPlaying = false;
            throw error;
        }
    }

    stop() {
        this.isPlaying = false;
        this.activeSource?.stop();
        this.activeSource = null;
    }

    async toggle() {
        if (this.isPlaying) {
            this.stop();
            return false;
        }

        return this.play();
    }
}
