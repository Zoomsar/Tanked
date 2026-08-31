export class SoundEffects {
    constructor() {
        /** @type {Record<string, {audio: HTMLAudioElement, volume: number}>} */
        this.sounds = {
            "button-click": {
                audio: new Audio("/assets/audio/button-click.ogg"),
                volume: 0.25,
            },
            "power-up": {
                audio: new Audio("/assets/audio/power-up.ogg"),
                volume: 0.05,
            },
            shoot: {
                audio: new Audio("/assets/audio/tank-shot-single-02.ogg"),
                volume: 0.2,
            },
        };
    }

    /**
     * @param {string} soundName
     */
    play(soundName) {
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
}
