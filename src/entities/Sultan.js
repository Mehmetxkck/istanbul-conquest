
import { toIso } from "../systems/Isometric.js";

export default class Sultan {

    constructor(scene, x, y) {

        this.scene = scene;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x,
            p.y
        );

        const g = scene.add.graphics();

        // Gölge
        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(0, 2, 54, 18);

        // Beyaz atın bacakları
        g.fillStyle(0xc5c4ba);

        [-17, -8, 10, 18].forEach(x => {
            g.fillRect(x, -15, 5, 17);
        });

        // At gövdesi
        g.fillStyle(0xeeeade);
        g.fillEllipse(0, -21, 48, 25);

        // At boynu
        g.fillEllipse(18, -34, 16, 30);

        // At başı
        g.fillEllipse(25, -44, 18, 13);

        // Altın işlemeli eyer
        g.fillStyle(0xd3a747);
        g.fillRoundedRect(-14, -33, 28, 18, 3);

        g.fillStyle(0x8e2529);
        g.fillRoundedRect(-11, -31, 22, 14, 3);

        // Sultan gövdesi
        g.fillStyle(0x8e2529);
        g.fillRoundedRect(-10, -56, 20, 28, 4);

        // Kaftan işlemeleri
        g.lineStyle(3, 0xd5b35e);
        g.lineBetween(0, -55, 0, -30);

        // Baş
        g.fillStyle(0xdcb48d);
        g.fillCircle(0, -62, 8);

        // Sarık
        g.fillStyle(0xf2ebd8);
        g.fillEllipse(0, -70, 26, 15);

        g.fillStyle(0xd6c9b0);
        g.fillEllipse(0, -75, 16, 8);

        // Taç simgesi
        g.fillStyle(0xf3c95f);

        g.fillPoints([
            { x: -10, y: -86 },
            { x: -12, y: -97 },
            { x: -4, y: -91 },
            { x: 0, y: -101 },
            { x: 5, y: -91 },
            { x: 12, y: -97 },
            { x: 10, y: -86 }
        ], true);

        this.nameLabel = scene.add.text(
            0, -115,
            "Fatih Sultan Mehmet",
            {
                fontFamily: "Georgia",
                fontSize: "13px",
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

    setLeader(username) {

        this.nameLabel.setText(
            `♛ ${username}`
        );

        this.scene.tweens.add({
            targets: this.container,
            scaleX: 1.12,
            scaleY: 1.12,
            duration: 250,
            yoyo: true
        });
    }
}
