import { LoopingSound } from "./LoopingSound.js";

export class SoundEffects {
    constructor() {
        this.masterVolume = 0.8;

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
            "game-draw": {
                audio: new Audio("/assets/audio/game-draw.mp3"),
                volume: 0.15,
            },
            "message-notification": {
                audio: new Audio("/assets/audio/message-notification.mp3"),
                volume: 0.1,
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

    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));

        for (const loopingSound of Object.values(this.loopingSounds)) {
            loopingSound.setMasterVolume(this.masterVolume);
        }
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
        sound.audio.volume = sound.volume * this.masterVolume;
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
}
