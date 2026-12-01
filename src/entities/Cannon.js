
import { toIso } from "../systems/Isometric.js";

export default class Cannon {

    constructor(scene, x, y) {

        this.scene = scene;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x, p.y
        );

        const g = scene.add.graphics();

        // Gölge
        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(0, 3, 55, 20);

        // Ahşap taşıyıcı
        g.fillStyle(0x755035);

        g.fillRoundedRect(
            -17, -24,
            34, 30, 3
        );

        // Tekerlekler
        [-20, 20].forEach(x => {

            g.fillStyle(0x543c29);
            g.fillCircle(x, -5, 12);

            g.lineStyle(3, 0xa28a60);
            g.strokeCircle(x, -5, 10);

            g.lineStyle(2, 0x92764e);

            g.lineBetween(
                x - 8, -5,
                x + 8, -5
            );

            g.lineBetween(
                x, -13,
                x, 3
            );
        });

        // Top namlusu
        this.barrel = scene.add.graphics();

        this.barrel.fillStyle(0x4d5351);

        this.barrel.fillPoints([
            { x: -10, y: -10 },
            { x: 10, y: -10 },
            { x: 7, y: -49 },
            { x: -7, y: -49 }
        ], true);

        // Metal kuşaklar
        this.barrel.lineStyle(4, 0x848b83);

        this.barrel.lineBetween(
            -9, -19,
            9, -19
        );

        this.barrel.lineBetween(
            -8, -38,
            8, -38
        );

        // Namlu ağzı
        this.barrel.fillStyle(0x262d29);
        this.barrel.fillEllipse(0, -49, 15, 7);

        this.container.add([
            g,
            this.barrel
        ]);

        this.container.setDepth(p.y);

        this.container.setScale(p.scale);
    }

    getMuzzlePosition() {

        return {
            x: this.container.x,

            y: this.container.y
                - 49 * this.container.scaleY
        };
    }

    recoil() {

        this.scene.tweens.killTweensOf(
            this.barrel
        );

        this.barrel.y = 0;

        this.scene.tweens.add({

            targets: this.barrel,

            y: 8,

            duration: 100,

            yoyo: true
        });
    }
}
