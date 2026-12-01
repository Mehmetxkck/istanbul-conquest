
import { toIso } from "../systems/Isometric.js";
import { UNIT_TYPES } from "../config/GameConfig.js";

export default class Soldier {

    constructor(scene, x, y, type, username) {

        this.scene = scene;
        this.type = type;
        this.username = username;

        this.gridX = x;
        this.gridY = y;

        this.state = "idle";

        this.targetX = x;
        this.targetY = y;

        this.nextAttack = 0;
        this.walkTime = 0;

        this.attackTween = null;

        this.groupSize = 1;
        this.lastDustTime = 0;

        const stats = UNIT_TYPES[type];

        this.health = stats.health;
        this.damage = stats.damage;
        this.speed = stats.speed;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x, p.y
        );

        const g = scene.add.graphics();
        this.body = g;

        if (type === "cavalry") {

            this.drawCavalry(g, stats.color);

        } else {

            this.drawInfantry(g, stats.color);
        }

        this.container.add(g);

        this.nameLabel = scene.add.text(
            0, -65,
            username,
            {
                fontFamily: "Arial",
                fontSize: "12px",
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        this.nameLabel.setVisible(false);

        this.container.add(this.nameLabel);

        this.groupLabel = scene.add.text(

            0,
            this.type === "cavalry" ? -88 : -52,

            "",

            {
                fontFamily: "Arial",
                fontSize: "13px",
                fontStyle: "bold",
                color: "#f4d27b",
                stroke: "#18251e",
                strokeThickness: 4
            }

        ).setOrigin(0.5);

        this.container.add(this.groupLabel);

        this.groupLabel.setVisible(false);


        this.container.setScale(p.scale);
        this.container.setDepth(p.y);

        this.container.setSize(32, 55);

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
        g.fillEllipse(0, 2, 26, 11);

        // Ayaklar
        g.fillStyle(0x392d25);

        g.fillRoundedRect(-8, -9, 6, 12, 2);
        g.fillRoundedRect(2, -9, 6, 12, 2);

        // Arkadan görünen kaftan
        g.fillStyle(color);

        g.fillPoints([
            { x: -9, y: -29 },
            { x: 9, y: -29 },
            { x: 12, y: -8 },
            { x: -12, y: -8 }
        ], true);

        // Kaftan orta çizgisi
        g.lineStyle(2, 0x51282a, 0.5);
        g.lineBetween(0, -28, 0, -9);

        // Omuzlar
        g.fillStyle(color);
        g.fillCircle(-9, -25, 5);
        g.fillCircle(9, -25, 5);

        // Başın arkası
        g.fillStyle(0x9b7355);
        g.fillCircle(0, -33, 6);

        // Yeniçeri başlığı
        g.fillStyle(0xece4d2);

        g.fillRoundedRect(
            -8, -46,
            16, 15, 3
        );

        // Başlığın arkaya sarkan bölümü
        g.fillStyle(0xd5cbb8);

        g.fillPoints([
            { x: -5, y: -34 },
            { x: 5, y: -34 },
            { x: 4, y: -20 },
            { x: -4, y: -20 }
        ], true);

        if (this.type === "janissary") {

            // Kılıç
            g.lineStyle(3, 0xd5d9db);
            g.lineBetween(12, -15, 16, -37);

            g.lineStyle(3, 0x8a663d);
            g.lineBetween(9, -17, 17, -15);

            // Kalkan
            g.fillStyle(0x785b36);
            g.fillCircle(-12, -19, 7);

            g.fillStyle(0xc5a15a);
            g.fillCircle(-12, -19, 2);

        } else if (this.type === "archer") {

            // Sırttaki ok kılıfı
            g.fillStyle(0x65452d);

            g.fillRoundedRect(
                -5, -29,
                10, 21, 2
            );

            // Oklar
            g.lineStyle(2, 0xd5c5a4);

            [-3, 0, 3].forEach(x => {

                g.lineBetween(
                    x, -25,
                    x, -39
                );
            });

            // Yay
            g.lineStyle(2, 0xc19b61);

            g.beginPath();
            g.arc(10, -24, 13, -1.4, 1.4);
            g.strokePath();

            g.lineStyle(1, 0xe6dcc4);

            g.lineBetween(
                12, -37,
                12, -11
            );
        }
    }

    drawCavalry(g, color) {

        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(0, 3, 34, 15);

        // Atın arka ayakları
        g.fillStyle(0x493125);

        g.fillRect(-11, -12, 6, 16);
        g.fillRect(5, -12, 6, 16);

        // Atın arkadan görünümü
        g.fillStyle(0x745039);

        g.fillEllipse(0, -20, 31, 38);

        // Atın başı
        g.fillEllipse(0, -49, 13, 22);

        // Kuyruk
        g.fillStyle(0x38291f);

        g.fillRoundedRect(
            -3, -12,
            6, 18, 3
        );

        // Eyer
        g.fillStyle(0x9d3030);
        g.fillEllipse(0, -29, 25, 18);

        // Sipahi sırtı
        g.fillStyle(color);

        g.fillRoundedRect(
            -9, -51,
            18, 25, 3
        );

        g.fillStyle(0xdcb48d);
        g.fillCircle(0, -56, 6);

        // Miğfer
        g.fillStyle(0xb8b7ad);

        g.fillTriangle(
            -8, -57,
            0, -69,
            8, -57
        );

        // Mızrak
        g.lineStyle(2, 0x9d7849);

        g.lineBetween(
            12, -23,
            12, -76
        );

        g.fillStyle(0xd5d9db);

        g.fillTriangle(
            8, -74,
            12, -85,
            16, -74
        );
    }

    startMovement(targetX, targetY) {

        this.targetX = targetX;
        this.targetY = targetY;

        this.state = "walking";
    }

    updateMovement(delta) {

        if (this.state !== "walking") {
            return;
        }

        const dx = this.targetX - this.gridX;
        const dy = this.targetY - this.gridY;

        const distance = Math.hypot(dx, dy);

        const movementSpeed = this.speed / 30;

        const step = movementSpeed *
            Math.min(delta, 50) / 1000;

        if (distance <= step) {

            this.gridX = this.targetX;
            this.gridY = this.targetY;

            this.state = "attacking";

            this.body.y = 0;
            this.body.rotation = 0;

            this.nextAttack =
                this.scene.time.now
                + 500
                + Math.random() * 1000;

        } else {

            this.gridX += dx / distance * step;
            this.gridY += dy / distance * step;

            this.walkTime += delta;
            if (
                this.walkTime - this.lastDustTime > 450
            ) {

                this.lastDustTime = this.walkTime;

                this.scene.effectsSystem?.dust(

                    this.container.x,
                    this.container.y
                );
            }

            // Yürüme ve at hareketi
            const amplitude =
                this.type === "cavalry" ? 3 : 2;

            this.body.y =
                -Math.abs(
                    Math.sin(this.walkTime / 85)
                ) * amplitude;

            this.body.rotation =
                Math.sin(this.walkTime / 130)
                * 0.025;
        }

        const p = toIso(
            this.gridX,
            this.gridY
        );

        this.container.setPosition(
            p.x, p.y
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

        if (this.type === "archer") {

            this.attackTween =
                this.scene.tweens.add({

                    targets: this.body,

                    rotation: -0.08,

                    duration: 180,

                    yoyo: true
                });

        } else {

            this.attackTween =
                this.scene.tweens.add({

                    targets: this.body,

                    y: -5,

                    rotation: 0.10,

                    duration: 150,

                    yoyo: true
                });
        }
    }

    stopMovement() {

        this.state = "idle";

        if (this.attackTween) {

            this.attackTween.stop();
        }

        this.body.y = 0;
        this.body.rotation = 0;
    }

    updateGroupLabel() {

        this.groupLabel.setText(
            `×${this.groupSize}`
        );

        this.groupLabel.setVisible(
            this.groupSize > 1
        );
    }


    destroy() {

        this.container.destroy();
    }
}
