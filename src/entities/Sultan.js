
import { toIso } from "../systems/Isometric.js";

export default class Sultan {

    constructor(scene, x, y) {

        this.scene = scene;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x, p.y
        );

        const g = scene.add.graphics();
        this.body = g;

        // Gölge
        g.fillStyle(0x000000, 0.3);
        g.fillEllipse(0, 3, 45, 18);

        // Beyaz at
        g.fillStyle(0xc5c4ba);

        g.fillRect(-14, -15, 7, 20);
        g.fillRect(7, -15, 7, 20);

        g.fillStyle(0xeeeade);

        g.fillEllipse(0, -25, 40, 48);
        g.fillEllipse(0, -58, 17, 24);

        // Kuyruk
        g.fillStyle(0xd5d0c5);

        g.fillRoundedRect(
            -4, -12,
            8, 23, 4
        );

        // Eyer
        g.fillStyle(0xd3a747);
        g.fillEllipse(0, -34, 35, 25);

        // Sultan kaftanı
        g.fillStyle(0x8e2529);

        g.fillPoints([
            { x: -13, y: -64 },
            { x: 13, y: -64 },
            { x: 21, y: -26 },
            { x: -21, y: -26 }
        ], true);

        // Altın işlemeler
        g.lineStyle(3, 0xd5b35e);

        g.strokePoints([
            { x: -13, y: -64 },
            { x: 13, y: -64 },
            { x: 21, y: -26 },
            { x: -21, y: -26 }
        ], true);

        // Baş ve sarık
        g.fillStyle(0xdcb48d);
        g.fillCircle(0, -71, 8);

        g.fillStyle(0xf2ebd8);
        g.fillEllipse(0, -79, 28, 17);

        g.fillStyle(0xd6c9b0);
        g.fillEllipse(0, -84, 18, 8);

        // Altın taç
        g.fillStyle(0xf3c95f);

        g.fillPoints([
            { x: -10, y: -98 },
            { x: -12, y: -109 },
            { x: -4, y: -103 },
            { x: 0, y: -113 },
            { x: 5, y: -103 },
            { x: 12, y: -109 },
            { x: 10, y: -98 }
        ], true);

        this.nameLabel = scene.add.text(
            0, -128,
            "Fatih Sultan Mehmet",
            {
                fontFamily: "Georgia",
                fontSize: "14px",
                fontStyle: "bold",
                color: "#f4d27b",
                stroke: "#000000",
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.container.add([
            g,
            this.nameLabel
        ]);

        this.container.setDepth(p.y + 1);
    }
    update(time) {

        this.body.y =
            Math.sin(time / 500) * 1.5;

        this.body.rotation =
            Math.sin(time / 800) * 0.012;
    }

    setLeader(username) {

        this.nameLabel.setText(
            `♛ ${username}`
        );

        this.scene.tweens.killTweensOf(
            this.container
        );

        this.container.setScale(1);

        this.scene.tweens.add({

            targets: this.container,

            scaleX: 1.12,
            scaleY: 1.12,

            duration: 250,
            yoyo: true
        });
    }
}
