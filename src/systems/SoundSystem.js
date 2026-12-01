
export default class SoundSystem {

    constructor() {

        this.context = null;

        this.enabled = true;

        this.volume = 0.25;

        this.lastPlayed = new Map();

        window.addEventListener(

            "pointerdown",

            () => this.unlock(),

            { once: true }
        );
    }

    unlock() {

        if (!this.context) {

            const AudioContext =

                window.AudioContext ||

                window.webkitAudioContext;

            if (!AudioContext) return;

            this.context = new AudioContext();
        }

        if (this.context.state === "suspended") {

            this.context.resume().catch(console.error);
        }
    }

    setEnabled(enabled) {

        this.enabled = enabled;
    }

    canPlay(name, interval) {

        if (!this.enabled || !this.context) {

            return false;
        }

        if (this.context.state !== "running") {

            return false;
        }

        const now = performance.now();

        const last =
            this.lastPlayed.get(name) ?? -Infinity;

        if (now - last < interval) {

            return false;
        }

        this.lastPlayed.set(name, now);

        return true;
    }

    tone(
        startFrequency,
        endFrequency,
        duration,
        volume = 1,
        type = "sine",
        delay = 0
    ) {

        const ctx = this.context;

        if (!ctx) return;

        const start = ctx.currentTime + delay;

        const oscillator = ctx.createOscillator();

        const gain = ctx.createGain();

        oscillator.type = type;

        oscillator.frequency.setValueAtTime(

            startFrequency,

            start
        );

        oscillator.frequency.exponentialRampToValueAtTime(

            Math.max(1, endFrequency),

            start + duration
        );

        gain.gain.setValueAtTime(

            Math.max(0.001, this.volume * volume),

            start
        );

        gain.gain.exponentialRampToValueAtTime(

            0.001,

            start + duration
        );

        oscillator.connect(gain);

        gain.connect(ctx.destination);

        oscillator.start(start);

        oscillator.stop(start + duration);
    }

    noise(duration, frequency, volume = 1) {

        const ctx = this.context;

        if (!ctx) return;

        const length = Math.floor(

            ctx.sampleRate * duration
        );

        const buffer = ctx.createBuffer(

            1,

            length,

            ctx.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < length; i++) {

            data[i] =

                (Math.random() * 2 - 1) *

                Math.pow(1 - i / length, 2);
        }

        const source = ctx.createBufferSource();

        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();

        filter.type = "lowpass";

        filter.frequency.value = frequency;

        const gain = ctx.createGain();

        gain.gain.value = this.volume * volume;

        source.connect(filter);

        filter.connect(gain);

        gain.connect(ctx.destination);

        source.start();
    }

    cannon() {

        if (!this.canPlay("cannon", 200)) return;

        this.noise(0.9, 450, 0.8);

        this.tone(95, 25, 0.7, 0.6);
    }

    sword() {

        if (!this.canPlay("sword", 300)) return;

        this.noise(0.12, 3500, 0.15);

        this.tone(1200, 400, 0.09, 0.08);
    }

    arrow() {

        if (!this.canPlay("arrow", 350)) return;

        this.noise(0.18, 1800, 0.12);
    }

    coronation() {

        if (!this.canPlay("coronation", 500)) return;

        [392, 494, 587, 784].forEach(

            (frequency, index) => {

                this.tone(

                    frequency,

                    frequency,

                    0.4,

                    0.4,

                    "triangle",

                    index * 0.15
                );
            }
        );
    }

    victory() {

        if (!this.canPlay("victory", 1000)) return;

        const notes = [

            261.63,

            329.63,

            392,

            523.25,

            392,

            523.25
        ];

        notes.forEach((frequency, index) => {

            this.tone(

                frequency,

                frequency,

                0.65,

                0.45,

                "triangle",

                index * 0.24
            );
        });
    }
}
