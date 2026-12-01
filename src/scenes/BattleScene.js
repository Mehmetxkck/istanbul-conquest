
import Phaser from "phaser";

import Soldier from "../entities/Soldier.js";
import Sultan from "../entities/Sultan.js";

import Terrain from "../world/Terrain.js";
import Fortress from "../world/Fortress.js";

import GiftSystem from "../systems/GiftSystem.js";
import Leaderboard from "../systems/Leaderboard.js";

import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class BattleScene extends Phaser.Scene {

    constructor() {
        super("BattleScene");
    }

    create() {

        this.soldiers = [];

        this.unitCounts = {
            janissary: 0,
            archer: 0,
            cavalry: 0
        };

        this.occupiedTiles = new Set();
        this.joinedPlayers = new Set();

        this.finished = false;
        this.currentLeader = null;

        this.testUsers = [
            "Fatih1453",
            "Alp34",
            "Osmanli06"
        ];

        this.testUserIndex = 0;
        this.joinCounter = 0;

        this.leaderboard = new Leaderboard();

        this.terrain = new Terrain(this);
        this.fortress = new Fortress(this);

        this.sultan = new Sultan(this, 1, 7);

        this.giftSystem = new GiftSystem(this);

        this.createUI();
        this.updateUI();
        this.updateLeaderboard();

        this.spawnUnits(
            "janissary",
            10,
            "Başlangıç"
        );
    }

    createUI() {

        const gold = "#e6c47a";

        // Ana başlık
        this.add.text(
            360, 35,
            "İSTANBUL'UN FETHİ",
            {
                fontFamily: "Georgia",
                fontSize: "34px",
                fontStyle: "bold",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.add.text(
            360, 78,
            "1453  •  CANLI KUŞATMA",
            {
                fontFamily: "Georgia",
                fontSize: "17px",
                color: "#b9b7a6"
            }
        ).setOrigin(0.5).setDepth(2000);

        // Fatih Sultan Mehmet paneli
        const panel = this.add.graphics();

        panel.fillStyle(0x29352a);
        panel.fillRoundedRect(
            30, 110, 660, 85, 10
        );

        panel.lineStyle(2, 0x9d8146);
        panel.strokeRoundedRect(
            30, 110, 660, 85, 10
        );

        panel.setDepth(2000);

        this.add.text(
            360, 132,
            "♛ FATİH SULTAN MEHMET ♛",
            {
                fontFamily: "Georgia",
                fontSize: "17px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2001);

        this.leaderText = this.add.text(
            360, 165,
            "Henüz destekçi yok",
            {
                fontFamily: "Arial",
                fontSize: "23px",
                fontStyle: "bold",
                color: "#ffffff"
            }
        ).setOrigin(0.5).setDepth(2001);

        // Sur dayanıklılığı
        this.wallText = this.add.text(
            360, 225,
            "",
            {
                fontFamily: "Arial",
                fontSize: "17px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.wallBar = this.add.graphics();
        this.wallBar.setDepth(2000);

        // Asker sayıları
        this.unitText = this.add.text(
            360, 715,
            "",
            {
                fontFamily: "Arial",
                fontSize: "19px",
                color: "#ffffff",
                align: "center"
            }
        ).setOrigin(0.5).setDepth(2000);

        // Bildirim alanı
        this.notificationText = this.add.text(
            360, 760,
            "Kuşatma başladı!",
            {
                fontFamily: "Arial",
                fontSize: "17px",
                color: gold,
                align: "center",
                wordWrap: { width: 650 }
            }
        ).setOrigin(0.5).setDepth(2000);

        // Liderlik tablosu
        this.add.text(
            360, 808,
            "EN BÜYÜK DESTEKÇİLER",
            {
                fontFamily: "Georgia",
                fontSize: "20px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.rankingText = this.add.text(
            55, 838,
            "",
            {
                fontFamily: "Arial",
                fontSize: "17px",
                color: "#e5e4da",
                lineSpacing: 7
            }
        ).setDepth(2000);

        // Test kullanıcısı
        this.testUserText = this.add.text(
            360, 950,
            "",
            {
                fontFamily: "Arial",
                fontSize: "16px",
                color: "#b9c4b7"
            }
        ).setOrigin(0.5).setDepth(2000);

        this.updateTestUser();

        this.createButton(
            360, 985, 300,
            "Test kullanıcısını değiştir",
            0x3c4c3c,
            () => {
                this.testUserIndex =
                    (this.testUserIndex + 1)
                    % this.testUsers.length;

                this.updateTestUser();
            }
        );

        // Test etkileşimleri
        this.createButton(
            180, 1035, 300,
            "KATIL +1",
            0x922e30,
            () => {
                this.joinCounter++;

                this.handleJoin(
                    `Izleyici_${this.joinCounter}`
                );
            }
        );

        this.createButton(
            540, 1035, 300,
            "GÜL +5",
            0x922e30,
            () => this.sendTestGift("rose")
        );

        this.createButton(
            180, 1090, 300,
            "DONUT - TOP",
            0x76603b,
            () => this.sendTestGift("donut")
        );

        this.createButton(
            540, 1090, 300,
            "KALP +10 OKÇU",
            0x76603b,
            () => this.sendTestGift("heart")
        );

        this.createButton(
            180, 1145, 300,
            "PARFÜM +5 SİPAHİ",
            0x315b48,
            () => this.sendTestGift("perfume")
        );

        this.createButton(
            540, 1145, 300,
            "ŞAHİ TOPU",
            0x315b48,
            () => this.sendTestGift("universe")
        );

        this.createButton(
            360, 1200, 300,
            "KUŞATMAYI SIFIRLA",
            0x3c4c3c,
            () => this.scene.restart()
        );

        this.add.text(
            360, 1250,
            "Gün 2  •  v0.2.0  •  Test Modu",
            {
                fontFamily: "Arial",
                fontSize: "13px",
                color: "#89998c"
            }
        ).setOrigin(0.5).setDepth(2000);
    }

    createButton(x, y, width, label, color, callback) {

        const bg = this.add.rectangle(
            x, y, width, 44, color
        );

        bg.setStrokeStyle(1, 0xa08b5b, 0.5);
        bg.setDepth(2000);

        bg.setInteractive({
            useHandCursor: true
        });

        this.add.text(
            x, y, label,
            {
                fontFamily: "Arial",
                fontSize: "16px",
                fontStyle: "bold",
                color: "#ffffff"
            }
        ).setOrigin(0.5).setDepth(2001);

        bg.on("pointerdown", callback);

        bg.on("pointerover", () => {
            bg.setAlpha(0.8);
        });

        bg.on("pointerout", () => {
            bg.setAlpha(1);
        });
    }

    updateTestUser() {

        this.testUserText.setText(
            `Test izleyicisi: ${this.testUsers[this.testUserIndex]
            }`
        );
    }

    sendTestGift(giftId) {

        this.giftSystem.handleGift(
            this.testUsers[this.testUserIndex],
            giftId
        );
    }

    handleJoin(username) {

        if (this.finished) {
            return;
        }

        if (this.joinedPlayers.has(username)) {
            return;
        }

        this.joinedPlayers.add(username);

        this.spawnUnits(
            "janissary",
            1,
            username
        );

        this.showNotification(
            `${username} orduya katıldı!`
        );
    }

    spawnUnits(type, amount, username) {

        if (this.finished) {
            return;
        }

        if (!(type in this.unitCounts)) {
            return;
        }

        // Gerçek toplam asker sayısı
        this.unitCounts[type] += amount;

        const reservedTiles = new Set([
            "0,0", "1,0", "3,0",
            "0,12", "0,13", "3,13",
            "2,1", "4,12", "8,0",
            "1,7"
        ]);

        const availableTiles = [];

        for (let x = 0; x < GAME_CONFIG.WALL_X; x++) {
            for (let y = 0; y < GAME_CONFIG.MAP_SIZE; y++) {

                const key = `${x},${y}`;

                if (
                    !this.occupiedTiles.has(key) &&
                    !reservedTiles.has(key)
                ) {
                    availableTiles.push({
                        x, y, key
                    });
                }
            }
        }

        const visibleCapacity = Math.max(
            0,
            GAME_CONFIG.MAX_VISIBLE_SOLDIERS
            - this.soldiers.length
        );

        const spawnCount = Math.min(
            amount,
            visibleCapacity,
            availableTiles.length
        );

        for (let i = 0; i < spawnCount; i++) {

            const index = Phaser.Math.Between(
                0,
                availableTiles.length - 1
            );

            const tile = availableTiles.splice(
                index, 1
            )[0];

            this.occupiedTiles.add(tile.key);

            const soldier = new Soldier(
                this,
                tile.x,
                tile.y,
                type,
                username
            );

            this.soldiers.push(soldier);
        }

        this.updateUI();
    }

    fireCannon(damage) {

        if (this.finished) {
            return;
        }

        const target = toIso(
            GAME_CONFIG.WALL_X,
            Phaser.Math.Between(3, 10)
        );

        const start = toIso(2, 7);

        const ball = this.add.circle(
            start.x,
            start.y - 20,
            6,
            0x252525
        );

        ball.setDepth(1500);

        this.tweens.add({

            targets: ball,

            x: target.x,
            y: target.y - 40,

            duration: 450,

            onComplete: () => {

                ball.destroy();

                if (this.finished) {
                    return;
                }

                this.fortress.takeDamage(damage);

                this.createExplosion(
                    target.x,
                    target.y - 40
                );

                this.cameras.main.shake(
                    180,
                    0.005
                );

                this.updateUI();

                if (this.fortress.health === 0) {
                    this.finishSiege();
                }
            }
        });
    }

    createExplosion(x, y) {

        const colors = [
            0xf4cc65,
            0xe98a32,
            0xb84624,
            0x777777
        ];

        for (let i = 0; i < 18; i++) {

            const particle = this.add.circle(
                x, y,
                Phaser.Math.Between(3, 9),
                Phaser.Utils.Array.GetRandom(colors)
            );

            particle.setDepth(1600);

            this.tweens.add({

                targets: particle,

                x: x + Phaser.Math.Between(-65, 65),
                y: y + Phaser.Math.Between(-75, 35),

                alpha: 0,
                scale: 0.2,

                duration: Phaser.Math.Between(
                    300, 750
                ),

                onComplete: () => {
                    particle.destroy();
                }
            });
        }
    }

    updateLeaderboard() {

        const leader = this.leaderboard.getLeader();

        if (!leader) {

            this.leaderText.setText(
                "Henüz destekçi yok"
            );

            this.rankingText.setText(
                "İlk destekçi bekleniyor..."
            );

            return;
        }

        this.leaderText.setText(
            `@${leader.username} • ${leader.coins} jeton`
        );

        if (this.currentLeader !== leader.username) {

            this.currentLeader = leader.username;

            this.sultan.setLeader(
                leader.username
            );
        }

        const ranking = this.leaderboard.getTop(3);

        this.rankingText.setText(

            ranking.map((player, index) => {

                return `${index + 1}. @${player.username}`
                    + ` — ${player.coins} jeton`;

            }).join("\n")
        );
    }

    updateUI() {

        this.unitText.setText(
            `Yeniçeri: ${this.unitCounts.janissary}`
            + `   |   Okçu: ${this.unitCounts.archer}`
            + `   |   Sipahi: ${this.unitCounts.cavalry}`
        );

        const percentage = this.fortress.getPercentage();

        this.wallText.setText(
            `SUR DAYANIKLILIĞI: `
            + `${this.fortress.health.toLocaleString("tr-TR")}`
            + ` / ${this.fortress.maxHealth.toLocaleString("tr-TR")}`
        );

        this.wallBar.clear();

        this.wallBar.fillStyle(0x303a31);

        this.wallBar.fillRoundedRect(
            40, 245, 640, 15, 7
        );

        if (percentage > 0) {

            this.wallBar.fillStyle(
                percentage > 0.5
                    ? 0xc6a458
                    : 0xb83d35
            );

            this.wallBar.fillRoundedRect(
                40,
                245,
                640 * percentage,
                15,
                7
            );
        }
    }

    showNotification(message) {
        this.notificationText.setText(message);
    }

    finishSiege() {

        this.finished = true;

        this.fortress.destroy();

        this.showNotification(
            "İSTANBUL FETHEDİLDİ!"
        );

        this.add.text(
            360, 470,
            "FETİH TAMAMLANDI!",
            {
                fontFamily: "Georgia",
                fontSize: "38px",
                fontStyle: "bold",
                color: "#f1cc70",
                stroke: "#152219",
                strokeThickness: 8
            }
        ).setOrigin(0.5).setDepth(3000);
    }
}
