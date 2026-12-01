
import Phaser from "phaser";

export default class EffectsSystem {

    constructor(scene) {

        this.scene = scene;

        this.activeParticles = 0;

        this.maxParticles = 180;
    }

    particle(x, y, options) {

        if (
            this.activeParticles >=
            this.maxParticles
        ) {
            return;
        }

        this.activeParticles++;

        const particle = this.scene.add.circle(

            x,
            y,
            options.radius ?? 3,
            options.color ?? 0xffffff,
            options.alpha ?? 1
        );

        particle.setDepth(
            options.depth ?? 1500
        );

        this.scene.tweens.add({

            targets: particle,

            x: x + (options.dx ?? 0),
            y: y + (options.dy ?? 0),

            alpha: 0,

            scaleX: options.scale ?? 0.2,
            scaleY: options.scale ?? 0.2,

            duration: options.duration ?? 500,

            onComplete: () => {

                particle.destroy();

                this.activeParticles =
                    Math.max(
                        0,
                        this.activeParticles - 1
                    );
            }
        });
    }

    dust(x, y) {

        for (let i = 0; i < 3; i++) {

            this.particle(x, y, {

                radius: Phaser.Math.Between(2, 5),

                color: 0xb5a17b,

                alpha: 0.35,

                dx: Phaser.Math.Between(-12, 12),

                dy: Phaser.Math.Between(-8, 2),

                duration: 450,

                scale: 1.8,

                depth: y - 1
            });
        }
    }

    wallImpact(x, y, strength = 1) {

        const count = Math.min(
            18,
            Math.ceil(4 * strength)
        );

        for (let i = 0; i < count; i++) {

            this.particle(x, y, {

                radius: Phaser.Math.Between(2, 5),

                color: Phaser.Utils.Array.GetRandom([
                    0xb0a58e,
                    0x857c68,
                    0xd5c9af
                ]),

                dx: Phaser.Math.Between(-30, 30),

                dy: Phaser.Math.Between(5, 35),

                duration: 500
            });
        }

        this.smoke(x, y, 3);
    }

    smoke(x, y, count = 5) {

        for (let i = 0; i < count; i++) {

            this.particle(x, y, {

                radius: Phaser.Math.Between(5, 12),

                color: 0x77736b,

                alpha: 0.25,

                dx: Phaser.Math.Between(-20, 20),

                dy: Phaser.Math.Between(-45, -15),

                scale: 2.5,

                duration: 900
            });
        }
    }

    swordSlash(x, y) {

        const slash = this.scene.add.graphics();

        slash.lineStyle(
            3,
            0xffe4a0,
            0.85
        );

        slash.beginPath();

        slash.arc(
            0, 0, 16,
            -2.4, 0.4
        );

        slash.strokePath();

        slash.setPosition(x, y);

        slash.setDepth(1450);

        this.scene.tweens.add({

            targets: slash,

            alpha: 0,

            scaleX: 1.3,
            scaleY: 1.3,

            duration: 180,

            onComplete: () => {
                slash.destroy();
            }
        });
    }
}
