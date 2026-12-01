
import { toIso } from "../systems/Isometric.js";
import { UNIT_TYPES } from "../config/GameConfig.js";

export default class Soldier {

    constructor(scene, x, y, type, username) {

        this.scene = scene;

        this.type = type;
        this.username = username;

        this.gridX = x;
        this.gridY = y;

        const stats = UNIT_TYPES[type];

        this.health = stats.health;
        this.damage = stats.damage;
        this.speed = stats.speed;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x,
            p.y
        );

        const g = scene.add.graphics();

        if (type === "cavalry") {
            this.drawCavalry(g, stats.color);
        } else {
            this.drawInfantry(g, stats.color);
        }

        this.container.add(g);

        this.nameLabel = scene.add.text(
            0,
            type === "cavalry" ? -55 : -43,
            username,
            {
                fontFamily: "Arial",
                fontSize: "10px",
                color: "#ffffff",
                stroke: "#18221a",
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        this.nameLabel.setVisible(false);

        this.container.add(this.nameLabel);

        this.container.setDepth(p.y);

        // Kullanıcı adı yalnızca asker seçildiğinde görünür.
        this.container.setSize(28, 45);

        this.container.setInteractive();

        this.container.on("pointerover", () => {
            this.nameLabel.setVisible(true);
        });

        this.container.on("pointerout", () => {
            this.nameLabel.setVisible(false);
        });

        this.container.setAlpha(0);

        scene.tweens.add({
            targets: this.container,
            alpha: 1,
            duration: 250
        });
    }

    drawInfantry(g, color) {

        // Gölge
        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(0, 1, 23, 10);

        // Bacaklar
        g.fillStyle(0x392d25);
        g.fillRect(-6, -8, 5, 9);
        g.fillRect(2, -8, 5, 9);

        // Gövde
        g.fillStyle(color);
        g.fillRoundedRect(-8, -26, 16, 20, 3);

        // Kemer
        g.fillStyle(0x624b2e);
        g.fillRect(-8, -13, 16, 4);

        g.fillStyle(0xd5b45d);
        g.fillRect(-2, -13, 4, 4);

        // Baş
        g.fillStyle(0xdcb48d);
        g.fillCircle(0, -30, 6);

        // Başlık
        g.fillStyle(0xece4d2);
        g.fillRoundedRect(-7, -41, 14, 12, 3);

        g.fillStyle(0xc4b9a3);
        g.fillRect(-7, -31, 14, 3);

        if (this.type === "janissary") {

            // Kılıç
            g.lineStyle(3, 0xcfd6dc);
            g.lineBetween(10, -12, 17, -31);

            g.lineStyle(3, 0x8a663d);
            g.lineBetween(7, -14, 14, -11);

            // Kalkan
            g.fillStyle(0x785b36);
            g.fillCircle(-10, -16, 6);

            g.fillStyle(0xc5a15a);
            g.fillCircle(-10, -16, 2);

        } else if (this.type === "archer") {

            // Yay
            g.lineStyle(2, 0xc19b61);

            g.beginPath();
            g.arc(8, -20, 12, -1.3, 1.3);
            g.strokePath();

            g.lineStyle(1, 0xe6dcc4);
            g.lineBetween(11, -31, 11, -9);

            // Ok
            g.lineStyle(1, 0xd2c5a5);
            g.lineBetween(4, -20, 24, -20);
        }
    }

    drawCavalry(g, color) {

        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(0, 2, 38, 15);

        // Atın bacakları
        g.fillStyle(0x493125);

        [-12, -5, 7, 14].forEach(x => {
            g.fillRect(x, -10, 4, 12);
        });

        // At gövdesi
        g.fillStyle(0x745039);
        g.fillEllipse(0, -14, 36, 18);

        // Boyun ve baş
        g.fillEllipse(13, -23, 11, 22);
        g.fillEllipse(19, -30, 14, 10);

        // Eyer
        g.fillStyle(0x9d3030);
        g.fillRoundedRect(-9, -24, 18, 12, 2);

        // Sipahi
        g.fillStyle(color);
        g.fillRoundedRect(-6, -39, 13, 18, 3);

        g.fillStyle(0xdcb48d);
        g.fillCircle(0, -43, 5);

        g.fillStyle(0xb8b7ad);
        g.fillTriangle(
            -6, -45,
            0, -54,
            6, -45
        );

        // Mızrak
        g.lineStyle(2, 0x9d7849);
        g.lineBetween(7, -25, 22, -57);

        g.fillStyle(0xd5d9db);
        g.fillTriangle(
            19, -54,
            25, -63,
            24, -51
        );
    }

    destroy() {
        this.container.destroy();
    }
}
