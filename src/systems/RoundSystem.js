
export default class RoundSystem {

    constructor(scene) {

        this.scene = scene;

        this.state = "battle";

        this.victoryDuration = 15;

        this.preparationDuration = 5;

        this.countdown = 20;

        this.overlay = null;

        this.countdownEvent = null;

        this.victoryEvent = null;

        this.stats = scene.registry.get(
            "liveSessionStats"
        ) ?? {

            round: 1,

            totalConquests: 0,

            totalCoins: 0,

            totalLikes: 0,

            totalSoldiers: 0,

            fastestConquest: null,

            history: []
        };

        scene.registry.set(
            "liveSessionStats",
            this.stats
        );

        // Mevcut fetih fonksiyonunu yeni
        // tur yönetim sistemine bağla.
        this.originalFinishSiege =
            scene.finishSiege;

        scene.finishSiege = () => {

            this.completeRound();
        };

        scene.events.once("shutdown", () => {

            this.cleanup();

            scene.finishSiege =
                this.originalFinishSiege;
        });

        this.createRoundLabel();
    }

    createRoundLabel() {

        this.roundLabel =
            this.scene.add.text(

                15,
                8,

                `TUR ${this.stats.round}`,

                {
                    fontFamily: "Arial",
                    fontSize: "13px",
                    fontStyle: "bold",
                    color: "#e6c47a"
                }

            ).setDepth(2500);

        this.conquestLabel =
            this.scene.add.text(

                705,
                8,

                `Fetih: ${this.stats.totalConquests}`,

                {
                    fontFamily: "Arial",
                    fontSize: "13px",
                    color: "#e6c47a"
                }

            ).setOrigin(1, 0)
                .setDepth(2500);
    }

    getRoundCoins() {

        // Bütün destekçileri iste.
        const players =
            this.scene.leaderboard.getTop(
                Number.MAX_SAFE_INTEGER
            );

        return players.reduce(

            (sum, player) =>

                sum + Number(
                    player.coins ?? 0
                ),

            0
        );
    }

    collectRoundStats() {

        const scene = this.scene;

        const leader =
            scene.leaderboard.getLeader();

        const topPlayers =
            scene.leaderboard.getTop(3);

        return {

            round: this.stats.round,

            leader: leader

                ? String(leader.username)
                    .replace(/^@+/, "")

                : null,

            coins: this.getRoundCoins(),

            likes:
                scene.likeSystem.totalLikes,

            soldiers:
                scene.armySystem.getTotalArmy(),

            duration:
                scene.siegeSystem.elapsedSeconds,

            topPlayers: topPlayers.map(player => ({

                username:
                    String(player.username)
                        .replace(/^@+/, ""),

                coins:
                    Number(player.coins ?? 0)
            }))
        };
    }

    saveRoundStats(result) {

        this.stats.totalConquests++;

        this.stats.totalCoins +=
            result.coins;

        this.stats.totalLikes +=
            result.likes;

        this.stats.totalSoldiers +=
            result.soldiers;

        if (

            this.stats.fastestConquest === null ||

            result.duration <
            this.stats.fastestConquest

        ) {

            this.stats.fastestConquest =
                result.duration;
        }

        this.stats.history.push(result);

        // Bellek kullanımını sınırlandır.
        if (this.stats.history.length > 100) {

            this.stats.history.shift();
        }

        this.scene.registry.set(

            "liveSessionStats",

            this.stats
        );

        this.conquestLabel.setText(

            `Fetih: ${this.stats.totalConquests}`
        );
    }

    completeRound() {

        if (this.state !== "battle") return;

        if (this.scene.finished) return;

        this.state = "victory";

        this.scene.finished = true;

        this.scene.armySystem.clearPending();

        this.scene.soldiers.forEach(soldier => {

            soldier.stopMovement();
        });

        this.scene.fortress.destroy();

        this.scene.updateUI();

        this.scene.showNotification(

            "İstanbul fethedildi!"
        );

        const result =
            this.collectRoundStats();

        this.saveRoundStats(result);

        this.scene.cameras.main.shake(

            350,

            0.005
        );

        // Surların yıkılmasını bekle.
        this.victoryEvent =
            this.scene.time.delayedCall(

                750,

                () => {

                    this.createVictoryScreen(
                        result
                    );

                    this.startCountdown();
                }
            );
    }

    formatNumber(number) {

        return Number(number)
            .toLocaleString("tr-TR");
    }

    formatDuration(seconds) {

        const hours =
            Math.floor(seconds / 3600);

        const minutes =
            Math.floor((seconds % 3600) / 60);

        const remaining =
            seconds % 60;

        return [

            hours,

            minutes,

            remaining

        ].map(value =>

            String(value).padStart(2, "0")

        ).join(":");
    }

    createOverlayText(
        x,
        y,
        text,
        size = 20,
        color = "#ffffff"
    ) {

        const label =
            this.scene.add.text(

                x,
                y,
                text,

                {
                    fontFamily: "Arial",
                    fontSize: `${size}px`,
                    fontStyle: "bold",
                    color,
                    align: "center",
                    stroke: "#17251b",
                    strokeThickness: 3,
                    wordWrap: {
                        width: 590
                    }
                }

            ).setOrigin(0.5);

        this.overlay.add(label);

        return label;
    }

    createVictoryScreen(result) {

        const scene = this.scene;

        this.overlay =
            scene.add.container(0, 0);

        this.overlay.setDepth(5000);

        const background =
            scene.add.rectangle(

                360, 640,

                720, 1280,

                0x101b14,

                0.88
            );

        // Arka plandaki test butonlarına
        // yanlışlıkla basılmasını engelle.
        background.setInteractive();

        this.overlay.add(background);

        const panel =
            scene.add.rectangle(

                360, 610,

                660, 1000,

                0x1e3024
            );

        panel.setStrokeStyle(
            3,
            0xc6a458
        );

        this.overlay.add(panel);

        this.createOverlayText(

            360, 165,

            "1453",

            30,

            "#e6c47a"
        );

        this.createOverlayText(

            360, 225,

            "İSTANBUL\nFETHEDİLDİ!",

            43,

            "#f4d27b"
        );

        this.createOverlayText(

            360, 310,

            `${result.round}. KUŞATMA TAMAMLANDI`,

            20,

            "#d4c6a4"
        );

        this.createOverlayText(

            360, 365,

            "♛ FATİH SULTAN MEHMET",

            22,

            "#f4d27b"
        );

        this.createOverlayText(

            360, 410,

            result.leader

                ? `@${result.leader}`

                : "Henüz lider belirlenmedi",

            30,

            "#ffffff"
        );

        this.createDivider(450);

        this.createOverlayText(

            360, 485,

            "KUŞATMA İSTATİSTİKLERİ",

            21,

            "#f4d27b"
        );

        this.createOverlayText(

            185, 530,

            "Kuşatma süresi",

            17,

            "#b9cbb8"
        );

        this.createOverlayText(

            185, 565,

            this.formatDuration(
                result.duration
            ),

            28
        );

        this.createOverlayText(

            535, 530,

            "Toplam asker",

            17,

            "#b9cbb8"
        );

        this.createOverlayText(

            535, 565,

            this.formatNumber(
                result.soldiers
            ),

            28
        );

        this.createOverlayText(

            185, 615,

            "Toplam beğeni",

            17,

            "#b9cbb8"
        );

        this.createOverlayText(

            185, 650,

            this.formatNumber(
                result.likes
            ),

            28,

            "#f3b6bd"
        );

        this.createOverlayText(

            535, 615,

            "Hediye coin",

            17,

            "#b9cbb8"
        );

        this.createOverlayText(

            535, 650,

            this.formatNumber(
                result.coins
            ),

            28,

            "#f4d27b"
        );

        this.createDivider(690);

        this.createOverlayText(

            360, 725,

            "EN BÜYÜK DESTEKÇİLER",

            21,

            "#f4d27b"
        );

        const medals = [

            "🥇",

            "🥈",

            "🥉"
        ];

        if (result.topPlayers.length === 0) {

            this.createOverlayText(

                360, 790,

                "Bu turda hediye gönderilmedi.",

                18
            );

        } else {

            result.topPlayers.forEach(

                (player, index) => {

                    this.createOverlayText(

                        360,

                        775 + index * 42,

                        `${medals[index]} ` +

                        `@${player.username} — ` +

                        `${this.formatNumber(
                            player.coins
                        )} coin`,

                        20,

                        index === 0

                            ? "#f4d27b"

                            : "#ffffff"
                    );
                }
            );
        }

        this.createDivider(895);

        this.createOverlayText(

            360, 930,

            `Yayın boyunca fetih: ${this.stats.totalConquests
            }`,

            18,

            "#b9cbb8"
        );

        this.createOverlayText(

            360, 965,

            `Toplam coin: ${this.formatNumber(
                this.stats.totalCoins
            )
            }`,

            18,

            "#b9cbb8"
        );

        this.countdownText =
            this.createOverlayText(

                360, 1020,

                "Yeni kuşatma: 20",

                27,

                "#f4d27b"
            );

        this.countdownTrack =
            scene.add.rectangle(

                360, 1065,

                560, 12,

                0x425144
            );

        this.overlay.add(
            this.countdownTrack
        );

        this.countdownBar =
            scene.add.rectangle(

                80, 1065,

                560, 12,

                0xd4ad55

            ).setOrigin(0, 0.5);

        this.overlay.add(
            this.countdownBar
        );

        this.overlay.setAlpha(0);

        scene.tweens.add({

            targets: this.overlay,

            alpha: 1,

            duration: 400
        });
    }

    createDivider(y) {

        const line =
            this.scene.add.rectangle(

                360,

                y,

                570,

                1,

                0x9e874f,

                0.6
            );

        this.overlay.add(line);
    }

    startCountdown() {

        this.countdown =

            this.victoryDuration +

            this.preparationDuration;

        this.countdownEvent =
            this.scene.time.addEvent({

                delay: 1000,

                loop: true,

                callback: () => {

                    this.countdown--;

                    this.updateCountdown();

                    if (this.countdown <= 0) {

                        this.startNextRound();
                    }
                }
            });
    }

    updateCountdown() {

        const total =

            this.victoryDuration +

            this.preparationDuration;

        this.countdownBar.width =

            560 * Math.max(

                0,

                this.countdown / total
            );

        if (

            this.countdown <=
            this.preparationDuration

        ) {

            this.state = "preparation";

            this.countdownText.setText(

                `Yeni savaş başlıyor: ${this.countdown
                }`
            );

            this.countdownText.setColor(
                "#b9e6ad"
            );

        } else {

            this.countdownText.setText(

                `Yeni kuşatma: ${this.countdown
                }`
            );
        }
    }

    startNextRound() {

        if (this.state === "restarting") {
            return;
        }

        this.state = "restarting";

        this.countdownEvent?.remove(false);

        this.stats.round++;

        this.scene.registry.set(

            "liveSessionStats",

            this.stats
        );

        this.scene.scene.restart();
    }

    cleanup() {

        this.countdownEvent?.remove(false);

        this.victoryEvent?.remove(false);
    }
}
