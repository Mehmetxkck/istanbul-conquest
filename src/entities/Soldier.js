
import { UNIT_TYPES } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Soldier {

    constructor(scene, x, y, type, username) {

        this.scene = scene;
        this.type = type;

        this.username = "@" + String(
            username || "Misafir"
        ).replace(/^@+/, "");

        this.gridX = x;
        this.gridY = y;

        this.targetX = x;
        this.targetY = y;

        this.state = "idle";

        this.groupSize = 1;

        this.nextAttack = 0;
        this.walkTime = 0;
        this.lastDustTime = 0;

        this.attackTween = null;

        this.formationTile = null;
        this.joinSequence = 0;

        const stats = UNIT_TYPES[type];

        this.health = stats.health;
        this.damage = stats.damage;
        this.speed = stats.speed;
        this.color = stats.color;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x,
            p.y
        );

        this.body = scene.add.graphics();

        this.container.add(this.body);

        if (type === "cavalry") {

            this.drawCavalry();

        } else {

            this.drawInfantry();
        }

        const labelY =
            type === "cavalry" ? -90 : -61;

        this.nameLabel = scene.add.text(

            0,
            labelY,

            this.username,

            {
                fontFamily: "Arial",
                fontSize: "12px",
                fontStyle: "bold",
                color: "#ffffff",
                stroke: "#142018",
                strokeThickness: 4
            }

        ).setOrigin(0.5);

        this.groupLabel = scene.add.text(

            0,
            labelY - 15,

            "",

            {
                fontFamily: "Arial",
                fontSize: "12px",
                fontStyle: "bold",
                color: "#f4d27b",
                stroke: "#142018",
                strokeThickness: 4
            }

        ).setOrigin(0.5);

        this.container.add([
            this.nameLabel,
            this.groupLabel
        ]);

        this.groupLabel.setVisible(false);

        this.container.setScale(p.scale);
        this.container.setDepth(p.y);
    }

    drawInfantry() {

        const g = this.body;

        // Gölge
        g.fillStyle(0x18271b, 0.35);
        g.fillEllipse(0, 0, 29, 10);

        // Bacaklar
        g.fillStyle(0x45352a);
        g.fillRect(-8, -13, 6, 13);
        g.fillRect(2, -13, 6, 13);

        // Ayakkabılar
        g.fillStyle(0x29251f);
        g.fillRect(-9, -3, 8, 5);
        g.fillRect(1, -3, 8, 5);

        // Kaftan
        g.fillStyle(this.color);

        g.fillPoints([
            { x: -9, y: -38 },
            { x: 9, y: -38 },
            { x: 13, y: -10 },
            { x: -13, y: -10 }
        ], true);

        // Kemer
        g.fillStyle(0x4b3527);
        g.fillRect(-11, -22, 22, 4);

        // Kollar
        g.fillStyle(this.color);
        g.fillRoundedRect(-15, -36, 7, 22, 2);
        g.fillRoundedRect(8, -36, 7, 22, 2);

        // Baş
        g.fillStyle(0xc79d72);
        g.fillCircle(0, -42, 8);

        if (this.type === "janissary") {

            // Yeniçeri başlığı
            g.fillStyle(0xeee7d7);
            g.fillRoundedRect(-9, -57, 18, 18, 4);

            g.fillStyle(0xd2c9b6);
            g.fillRect(-5, -42, 10, 17);

            // Kalkan
            g.fillStyle(0x72553b);
            g.fillCircle(-13, -24, 9);

            g.lineStyle(2, 0xc4a66a);
            g.strokeCircle(-13, -24, 9);

            g.fillStyle(0xb9a16d);
            g.fillCircle(-13, -24, 3);

            // Kılıç
            g.lineStyle(3, 0xd8dce0);
            g.lineBetween(13, -17, 21, -45);

            g.lineStyle(3, 0xa47b3e);
            g.lineBetween(9, -20, 18, -17);

        } else {

            // Okçu başlığı
            g.fillStyle(0x6c5638);
            g.fillRoundedRect(-8, -51, 16, 12, 3);

            // Sadak
            g.fillStyle(0x503b29);
            g.fillRoundedRect(-7, -35, 10, 25, 2);

            g.lineStyle(2, 0xd3bc8a);

            for (let i = 0; i < 3; i++) {

                g.lineBetween(
                    -5 + i * 3,
                    -33,
                    -5 + i * 3,
                    -47
                );
            }

            // Yay
            g.lineStyle(3, 0x785332);

            g.beginPath();
            g.arc(13, -27, 17, -1.5, 1.5);
            g.strokePath();

            g.lineStyle(1, 0xe1d2b2);
            g.lineBetween(14, -44, 14, -10);
        }
    }

    drawCavalry() {

        const g = this.body;

        // Gölge
        g.fillStyle(0x18271b, 0.35);
        g.fillEllipse(0, 0, 40, 13);

        // Atın bacakları
        g.fillStyle(0x4c3528);
        g.fillRect(-13, -20, 7, 20);
        g.fillRect(6, -20, 7, 20);

        // Atın gövdesi
        g.fillStyle(0x76513b);
        g.fillEllipse(0, -25, 32, 43);

        // Kuyruk
        g.lineStyle(5, 0x392c24);
        g.lineBetween(0, -14, -5, 2);

        // Eyer
        g.fillStyle(0x4b3629);
        g.fillRoundedRect(-15, -43, 30, 15, 4);

        // Sipahi gövdesi
        g.fillStyle(this.color);
        g.fillRoundedRect(-12, -67, 24, 30, 4);

        // Baş
        g.fillStyle(0xc49b74);
        g.fillCircle(0, -72, 8);

        // Miğfer
        g.fillStyle(0x9da6a7);
        g.fillRoundedRect(-9, -82, 18, 15, 5);

        // Mızrak
        g.lineStyle(3, 0x805e39);
        g.lineBetween(17, -20, 17, -91);

        g.fillStyle(0xd3d8da);
        g.fillTriangle(
            13, -89,
            21, -89,
            17, -103
        );

        // Kalkan
        g.fillStyle(0x6d553a);
        g.fillCircle(-15, -51, 11);

        g.lineStyle(2, 0xbda46d);
        g.strokeCircle(-15, -51, 11);
    }

    updateGroupLabel() {

        this.groupLabel.setText(
            `×${this.groupSize}`
        );

        this.groupLabel.setVisible(
            this.groupSize > 1
        );
    }

    startMovement(targetX, targetY) {

        this.targetX = targetX;
        this.targetY = targetY;

        this.state = "walking";

        this.nameLabel.setColor("#ffd36b");
    }

    updateMovement(delta) {

        if (this.state !== "walking") {
            return;
        }

        const dx = this.targetX - this.gridX;
        const dy = this.targetY - this.gridY;

        const distance = Math.hypot(dx, dy);

        const speed = this.speed / 30;

        const step =
            speed * Math.min(delta, 50) / 1000;

        if (distance <= step) {

            this.gridX = this.targetX;
            this.gridY = this.targetY;

            this.state = "attacking";

            this.body.y = 0;
            this.body.rotation = 0;

            this.nameLabel.setColor("#ffffff");

            this.nextAttack =
                this.scene.time.now +
                500 + Math.random() * 1000;

        } else {

            this.gridX += dx / distance * step;
            this.gridY += dy / distance * step;

            this.walkTime += delta;

            this.body.y =
                Math.sin(this.walkTime / 90) * 2;

            this.body.rotation =
                Math.sin(this.walkTime / 150) * 0.035;

            if (
                this.walkTime -
                this.lastDustTime > 450
            ) {

                this.lastDustTime = this.walkTime;

                this.scene.effectsSystem?.dust(
                    this.container.x,
                    this.container.y
                );
            }
        }

        const p = toIso(
            this.gridX,
            this.gridY
        );

        this.container.setPosition(
            p.x,
            p.y
        );

        this.container.setScale(p.scale);

        this.container.setDepth(p.y);
    }

    playAttackAnimation() {

        if (this.attackTween) {

            this.attackTween.stop();
        }

        this.body.y = 0;
        this.body.rotation = 0;

        this.attackTween =
            this.scene.tweens.add({

                targets: this.body,

                y: this.type === "archer"
                    ? -2 : -5,

                rotation: this.type === "archer"
                    ? -0.08 : 0.10,

                duration: 160,

                yoyo: true,

                onComplete: () => {

                    this.attackTween = null;
                }
            });
    }

    stopMovement() {

        this.state = "idle";

        if (this.attackTween) {

            this.attackTween.stop();
            this.attackTween = null;
        }

        this.body.y = 0;
        this.body.rotation = 0;
    }

    destroy() {

        this.stopMovement();

        this.scene.tweens.killTweensOf(
            this.body
        );

        this.container.destroy();
    }
}
