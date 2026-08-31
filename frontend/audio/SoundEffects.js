export class SoundEffects {
    constructor() {
        /** @type {Record<string, HTMLAudioElement>} */
        this.sounds = {};
    }

    play(soundName) {
        const sound = this.sounds[soundName];

        if (!sound) {
            return;
        }

        sound.currentTime = 0;
        sound.play();
    }
}
