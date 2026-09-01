import { LoopingSound } from "./LoopingSound.js";

export class SoundEffects {
    constructor() {
        /** @type {Record<string, {audio: HTMLAudioElement, volume: number}>} */
        this.sounds = {
            "button-click": {
                audio: new Audio("/assets/audio/button-click.ogg"),
                volume: 0.25,
            },
            "power-up": {
                audio: new Audio("/assets/audio/power-up.mp3"),
                volume: 0.05,
            },
            shoot: {
                audio: new Audio("/assets/audio/tank-shot.ogg"),
                volume: 0.3,
            },
            "bullet-bounce": {
                audio: new Audio("/assets/audio/bullet-bounce.wav"),
                volume: 0.1,
            },
            "bullet-destruction": {
                audio: new Audio("/assets/audio/bullet-destruction.wav"),
                volume: 0.05,
            },
            "tank-destruction": {
                audio: new Audio("/assets/audio/tank-destruction.wav"),
                volume: 0.15,
            },
            "countdown-tick": {
                audio: new Audio("/assets/audio/countdown-tick.wav"),
                volume: 0.12,
            },
            "game-start": {
                audio: new Audio("/assets/audio/game-start.wav"),
                volume: 0.18,
            },
            "game-win": {
                audio: new Audio("/assets/audio/game-win.mp3"),
                volume: 0.15,
            },
            "game-loss": {
                audio: new Audio("/assets/audio/game-loss.mp3"),
                volume: 0.15,
            },
        };

        /** @type {Record<string, LoopingSound>} */
        this.loopingSounds = {
            move: new LoopingSound("/assets/audio/tank-move.ogg", {
                volume: 0.01,
                startOffsetSeconds: 2,
            }),
        };
    }

    /**
     * @param {string} soundName
     */
    play(soundName) {
        const loopingSound = this.loopingSounds[soundName];

        if (loopingSound) {
            void loopingSound.play().catch((error) => {
                console.warn("Could not play sound", error);
            });
            return;
        }

        const sound = this.sounds[soundName];

        if (!sound) {
            return;
        }

        sound.audio.currentTime = 0;
        sound.audio.volume = sound.volume;
        void sound.audio.play().catch((error) => {
            console.warn("Could not play sound", error);
        });
    }

    /**
     * @param {string} soundName
     * @param {number} [fadeSeconds]
     */
    stop(soundName, fadeSeconds = 0.3) {
        const loopingSound = this.loopingSounds[soundName];

        if (loopingSound) {
            loopingSound.stop(fadeSeconds);
            return;
        }

        const sound = this.sounds[soundName];

        if (!sound) {
            return;
        }

        sound.audio.pause();
        sound.audio.currentTime = 0;
    }

    /**
     * @param {string} soundName
     * @returns {Promise<boolean>} whether the sound is playing after the toggle
     */
    async toggle(soundName) {
        const loopingSound = this.loopingSounds[soundName];

        if (loopingSound) {
            try {
                return await loopingSound.toggle();
            } catch (error) {
                console.warn("Could not toggle sound", error);
                return false;
            }
        }

        const sound = this.sounds[soundName];

        if (!sound) {
            return false;
        }

        if (sound.audio.paused) {
            this.play(soundName);
        } else {
            sound.audio.pause();
            sound.audio.currentTime = 0;
        }

        return !sound.audio.paused;
    }
}
