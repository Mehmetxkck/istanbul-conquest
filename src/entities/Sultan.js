
import { toIso } from "../systems/Isometric.js";

export default class Sultan {

    constructor(scene, x, y) {

        this.scene = scene;

        this.gridX = x;
        this.gridY = y;

        this.username = null;

        this.leaderChanges = 0;

        this.announcement = null;
        this.announcementTimer = null;

        this.crownTween = null;

        this.baseScale = 1.15;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x,
            p.y
        );

        this.container.setDepth(p.y + 5);

        this.container.setScale(
            this.baseScale
        );

        // Altın aura
        this.aura = scene.add.graphics();

        // Pelerin
        this.cape = scene.add.graphics();

        // Karakter gövdesi
        this.body = scene.add.graphics();

        // Taç
        this.crown = scene.add.graphics();

        this.container.add([

            this.aura,

            this.cape,

            this.body,

            this.crown
        ]);

        this.drawAura(0);

        this.drawCape(0);

        this.drawBody();

        this.drawCrown();

        this.crown.setVisible(false);

        this.createLabels();

        scene.events.once("shutdown", () => {

            this.announcementTimer?.remove(false);
        });
    }

    createLabels() {

        this.titleLabel = this.scene.add.text(

            0,

            -111,

            "FATİH SULTAN MEHMET",

            {
                fontFamily: "Arial",
                fontSize: "10px",
                fontStyle: "bold",
                color: "#f4ce67",
                stroke: "#17251b",
                strokeThickness: 3
            }

        ).setOrigin(0.5);

        this.nameLabel = this.scene.add.text(

            0,

            -94,

            "Lider bekleniyor",

            {
                fontFamily: "Arial",
                fontSize: "13px",
                fontStyle: "bold",
                color: "#ffffff",
                backgroundColor: "#17251b",
                stroke: "#17251b",
                strokeThickness: 2,

                padding: {
                    x: 5,
                    y: 3
                }
            }

        ).setOrigin(0.5);

        this.container.add([

            this.titleLabel,

            this.nameLabel
        ]);
    }

    drawAura(time) {

        const g = this.aura;

        g.clear();

        const pulse =

            0.65 +

            Math.sin(time / 400) * 0.20;

        const color = this.username

            ? 0xe8c35f

            : 0xa99c72;

        g.fillStyle(
            color,
            0.06 * pulse
        );

        g.fillEllipse(
            0, -20, 100, 85
        );

        g.fillStyle(
            color,
            0.08 * pulse
        );

        g.fillEllipse(
            0, -10, 78, 55
        );

        g.fillStyle(
            0x14251b,
            0.40
        );

        g.fillEllipse(
            0, 1, 57, 17
        );

        g.lineStyle(

            2,

            color,

            this.username
                ? pulse
                : 0.25
        );

        g.strokeEllipse(
            0, 1, 57, 17
        );

        if (!this.username) return;

        // Dönen altın ışık noktaları
        for (let i = 0; i < 8; i++) {

            const angle =

                time / 1200 +

                i * Math.PI / 4;

            const px =
                Math.cos(angle) * 29;

            const py =
                Math.sin(angle) * 8;

            g.fillStyle(
                0xffdf87,
                0.8
            );

            g.fillCircle(
                px,
                py,
                1.7
            );
        }
    }

    drawCape(time) {

        const g = this.cape;

        g.clear();

        const wave =

            Math.sin(time / 350) * 4;

        g.fillStyle(0x86242b);

        g.fillPoints([

            { x: -15, y: -65 },

            { x: 15, y: -65 },

            { x: 27 + wave, y: -8 },

            { x: 5, y: -15 },

            { x: -25 + wave, y: -8 }

        ], true);

        g.lineStyle(
            2,
            0xd6ae54
        );

        g.strokePoints([

            { x: -15, y: -65 },

            { x: -25 + wave, y: -8 },

            { x: 5, y: -15 },

            { x: 27 + wave, y: -8 },

            { x: 15, y: -65 }

        ], false);

        // Pelerin kıvrımları
        g.lineStyle(
            2,
            0x591c24,
            0.65
        );

        g.lineBetween(
            -9, -58,
            -14 + wave, -17
        );

        g.lineBetween(
            8, -58,
            16 + wave, -17
        );
    }

    drawBody() {

        const g = this.body;

        g.clear();

        // Bacaklar
        g.fillStyle(0x49382b);

        g.fillRect(
            -11, -21, 9, 21
        );

        g.fillRect(
            2, -21, 9, 21
        );

        // Çizmeler
        g.fillStyle(0x28241f);

        g.fillRoundedRect(
            -12, -7, 11, 9, 2
        );

        g.fillRoundedRect(
            1, -7, 11, 9, 2
        );

        // Altın zırh
        g.fillStyle(0xc9a34f);

        g.fillPoints([

            { x: -15, y: -63 },

            { x: 15, y: -63 },

            { x: 18, y: -24 },

            { x: -18, y: -24 }

        ], true);

        // Zırh gölgeleri
        g.fillStyle(0x927033);

        g.fillRect(
            -15, -60, 5, 32
        );

        g.fillStyle(0xf1d486);

        g.fillRect(
            7, -60, 5, 32
        );

        // Zırh plakaları
        g.lineStyle(
            1.5,
            0x87652e
        );

        for (
            let y = -55;
            y <= -30;
            y += 8
        ) {

            g.lineBetween(
                -15, y,
                15, y
            );
        }

        // Omuz zırhları
        g.fillStyle(0xe2bd66);

        g.fillRoundedRect(
            -23, -65, 15, 13, 4
        );

        g.fillRoundedRect(
            8, -65, 15, 13, 4
        );

        // Kollar
        g.fillStyle(0xa92d32);

        g.fillRoundedRect(
            -21, -53, 10, 25, 3
        );

        g.fillRoundedRect(
            11, -53, 10, 25, 3
        );

        // Altın bileklikler
        g.fillStyle(0xe5c16a);

        g.fillRect(
            -21, -33, 10, 6
        );

        g.fillRect(
            11, -33, 10, 6
        );

        // Kemer
        g.fillStyle(0x59432d);

        g.fillRect(
            -17, -30, 34, 6
        );

        g.fillStyle(0xf4ce67);

        g.fillRoundedRect(
            -5, -31, 10, 8, 2
        );

        // Baş
        g.fillStyle(0xc69b70);

        g.fillCircle(
            0, -70, 11
        );

        // Fatih'in sarığı
        g.fillStyle(0xeee6d4);

        g.fillEllipse(
            0, -78, 33, 24
        );

        g.lineStyle(
            2,
            0xc5baa3
        );

        g.beginPath();

        g.arc(
            0, -78, 12,
            Math.PI,
            Math.PI * 2
        );

        g.strokePath();

        g.lineBetween(
            -13, -75,
            13, -81
        );

        // Sarık üzerindeki altın detay
        g.fillStyle(0xd5b35f);

        g.fillCircle(
            0, -86, 3
        );

        // Kılıç
        g.lineStyle(
            4,
            0xdce2e3
        );

        g.lineBetween(
            22, -30,
            32, -66
        );

        g.lineStyle(
            1.5,
            0xffffff
        );

        g.lineBetween(
            24, -33,
            33, -65
        );

        // Kılıç kabzası
        g.lineStyle(
            4,
            0xc9a34f
        );

        g.lineBetween(
            16, -33,
            28, -29
        );

        // Altın kalkan
        g.fillStyle(0x8e6a30);

        g.fillCircle(
            -23, -40, 13
        );

        g.lineStyle(
            3,
            0xe6c46e
        );

        g.strokeCircle(
            -23, -40, 13
        );

        g.fillStyle(0xe6c46e);

        g.fillCircle(
            -23, -40, 4
        );
    }

    drawCrown() {

        const g = this.crown;

        g.clear();

        g.fillStyle(0xf4ce67);

        g.fillPoints([

            { x: -13, y: -7 },

            { x: -16, y: -22 },

            { x: -6, y: -14 },

            { x: 0, y: -26 },

            { x: 6, y: -14 },

            { x: 16, y: -22 },

            { x: 13, y: -7 }

        ], true);

        g.lineStyle(
            2,
            0xa77c2f
        );

        g.strokePoints([

            { x: -13, y: -7 },

            { x: -16, y: -22 },

            { x: -6, y: -14 },

            { x: 0, y: -26 },

            { x: 6, y: -14 },

            { x: 16, y: -22 },

            { x: 13, y: -7 }

        ], true);

        // Tacın kırmızı taşı
        g.fillStyle(0xb92e37);

        g.fillCircle(
            0, -12, 3
        );

        g.setPosition(
            0, -91
        );
    }

    normalizeUsername(username) {

        return String(
            username || ""
        ).trim().replace(/^@+/, "");
    }

    setLeader(username) {

        const name =
            this.normalizeUsername(
                username
            );

        if (!name) return;

        // Aynı kullanıcı liderse
        // animasyonu tekrar oynatma.
        if (this.username === name) {

            return;
        }

        const previousLeader =
            this.username;

        this.username = name;

        this.leaderChanges++;

        this.nameLabel.setText(

            "@" +

            Array.from(name)
                .slice(0, 24)
                .join("")
        );

        this.nameLabel.setColor(
            "#f4ce67"
        );

        this.crown.setVisible(true);

        this.playCoronation();

        this.showLeaderAnnouncement(

            name,

            previousLeader
        );
    }

    playCoronation() {

        const scene = this.scene;

        // Önceki animasyonları durdur.
        scene.tweens.killTweensOf(
            this.container
        );

        scene.tweens.killTweensOf(
            this.crown
        );

        this.container.setScale(
            this.baseScale
        );

        // Karakter büyüme animasyonu
        scene.tweens.add({

            targets: this.container,

            scaleX: 1.35,

            scaleY: 1.35,

            duration: 350,

            ease: "Sine.Out",

            yoyo: true
        });

        // Taç yukarıdan iner.
        this.crown.setY(-140);

        this.crown.setAlpha(0);

        this.crownTween =
            scene.tweens.add({

                targets: this.crown,

                y: -91,

                alpha: 1,

                duration: 650,

                ease: "Back.Out",

                onComplete: () => {

                    this.crownTween = null;
                }
            });

        this.createGoldenParticles();

        scene.cameras.main.shake(

            120,

            0.0015
        );
    }

    createGoldenParticles() {

        const scene = this.scene;

        const colors = [

            0xffe59a,

            0xf4ce67,

            0xd9a63d,

            0xffffff
        ];

        for (let i = 0; i < 24; i++) {

            const angle =
                i / 24 * Math.PI * 2;

            const distance =
                25 + Math.random() * 60;

            const x =
                this.container.x;

            const y =
                this.container.y - 55;

            const particle =
                scene.add.circle(

                    x,

                    y,

                    2 + Math.random() * 3,

                    colors[i % colors.length]
                );

            particle.setDepth(1700);

            scene.tweens.add({

                targets: particle,

                x: x +
                    Math.cos(angle) *
                    distance,

                y: y +
                    Math.sin(angle) *
                    distance,

                alpha: 0,

                scale: 0.1,

                duration:
                    500 + Math.random() * 400,

                ease: "Cubic.Out",

                onComplete: () => {

                    particle.destroy();
                }
            });
        }
    }

    showLeaderAnnouncement(
        username,
        previousLeader
    ) {

        const scene = this.scene;

        this.announcementTimer?.remove(false);

        if (this.announcement) {

            scene.tweens.killTweensOf(
                this.announcement
            );

            this.announcement.destroy();

            this.announcement = null;
        }

        const announcement =
            scene.add.container(
                360,
                405
            );

        this.announcement =
            announcement;

        announcement.setDepth(4000);

        const background =
            scene.add.rectangle(

                0,

                0,

                630,

                120,

                0x17251b,

                0.95
            );

        background.setStrokeStyle(
            3,
            0xd6ae54
        );

        const title =
            scene.add.text(

                0,

                -30,

                previousLeader

                    ? "♛ YENİ FATİH!"

                    : "♛ FATİH BELİRLENDİ!",

                {
                    fontFamily: "Arial",
                    fontSize: "24px",
                    fontStyle: "bold",
                    color: "#f4ce67"
                }

            ).setOrigin(0.5);

        const name =
            scene.add.text(

                0,

                7,

                "@" + Array.from(username)
                    .slice(0, 24)
                    .join(""),

                {
                    fontFamily: "Arial",
                    fontSize: "27px",
                    fontStyle: "bold",
                    color: "#ffffff"
                }

            ).setOrigin(0.5);

        const subtitle =
            scene.add.text(

                0,

                40,

                "Osmanlı ordusunun yeni lideri",

                {
                    fontFamily: "Arial",
                    fontSize: "15px",
                    color: "#d4c6a4"
                }

            ).setOrigin(0.5);

        announcement.add([

            background,

            title,

            name,

            subtitle
        ]);

        announcement.setAlpha(0);

        announcement.setScale(0.85);

        scene.tweens.add({

            targets: announcement,

            alpha: 1,

            scaleX: 1,

            scaleY: 1,

            duration: 250,

            ease: "Back.Out"
        });

        this.announcementTimer =
            scene.time.delayedCall(

                2500,

                () => {

                    if (
                        this.announcement !==
                        announcement
                    ) return;

                    scene.tweens.add({

                        targets: announcement,

                        alpha: 0,

                        y: 380,

                        duration: 350,

                        onComplete: () => {

                            if (
                                this.announcement ===
                                announcement
                            ) {

                                this.announcement =
                                    null;
                            }

                            announcement.destroy();
                        }
                    });
                }
            );
    }

    update(time) {

        // Hafif karakter hareketi
        this.body.y =

            Math.sin(time / 500) * 1.5;

        this.body.rotation =

            Math.sin(time / 800) * 0.012;

        // Pelerin animasyonu
        this.drawCape(time);

        // Altın aura animasyonu
        this.drawAura(time);

        // Taç havada hafifçe hareket eder.
        if (
            this.username &&
            !this.crownTween
        ) {

            this.crown.y =

                -91 +

                Math.sin(time / 350) * 2;
        }
    }

    destroy() {

        this.announcementTimer?.remove(false);

        this.scene.tweens.killTweensOf(
            this.container
        );

        this.scene.tweens.killTweensOf(
            this.crown
        );

        if (this.announcement) {

            this.scene.tweens.killTweensOf(
                this.announcement
            );

            this.announcement.destroy();

            this.announcement = null;
        }

        this.container.destroy();
    }
}
