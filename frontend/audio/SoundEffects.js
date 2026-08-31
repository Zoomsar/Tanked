export class SoundEffects {
    constructor() {
        /** @type {Record<string, HTMLAudioElement>} */
        this.sounds = {
            "button-click": new Audio("/assets/audio/button-click.ogg"),
        };
    }

    play(soundName) {
        const sound = this.sounds[soundName];

        if (!sound) {
            return;
        }

        sound.currentTime = 0;
        sound.volume = 0.25;
        void sound.play().catch((error) => {
            console.warn("Could not play sound", error);
        });
    }
}
