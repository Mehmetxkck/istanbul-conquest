
import Phaser from "phaser";

import Soldier from "../entities/Soldier.js";
import Sultan from "../entities/Sultan.js";
import Cannon from "../entities/Cannon.js";

import Terrain from "../world/Terrain.js";
import Fortress from "../world/Fortress.js";

import GiftSystem from "../systems/GiftSystem.js";
import LikeSystem from "../systems/LikeSystem.js";
import Leaderboard from "../systems/Leaderboard.js";

import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

import CombatSystem from "../systems/CombatSystem.js";
import BattleFlag from "../entities/BattleFlag.js";

import ArmySystem from "../systems/ArmySystem.js";
import SiegeSystem from "../systems/SiegeSystem.js";
import EffectsSystem from "../systems/EffectsSystem.js";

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

        // Fatih ordunun arkasında
        this.sultan = new Sultan(
            this, 13, 6.5
        );

        // İki fiziksel top
        this.cannons = [
            new Cannon(this, 12, 2),
            new Cannon(this, 12, 11)
        ];

        this.cannonIndex = 0;

        this.giftSystem = new GiftSystem(this);
        this.likeSystem = new LikeSystem(this);

        this.combatSystem = new CombatSystem(this);
        this.armySystem = new ArmySystem(this);

        this.effectsSystem = new EffectsSystem(this);

        this.siegeSystem = new SiegeSystem(this);

        this.flags = [
            new BattleFlag(this, 7, 0),
            new BattleFlag(this, 7, 13),
            new BattleFlag(this, 12, 0),
            new BattleFlag(this, 12, 13)
        ];

        this.createUI();

        this.spawnUnits(
            "janissary",
            10,
            "Başlangıç"
        );

        this.updateUI();
        this.updateLeaderboard();

        if (import.meta.env.DEV) {

            window.siegeTest = {

                army: (type, amount) => {

                    this.spawnUnits(
                        type,
                        amount,
                        "TestOrdusu"
                    );
                },

                likes: (amount) => {

                    this.likeSystem.handleLikes(
                        "TestIzleyicisi",
                        amount
                    );
                },

                damage: (amount) => {

                    if (
                        Number.isFinite(amount) &&
                        amount > 0
                    ) {

                        this.combatSystem.damageWall(
                            amount
                        );
                    }
                },

                stats: () => {

                    console.table({

                        janissary:
                            this.unitCounts.janissary,

                        archer:
                            this.unitCounts.archer,

                        cavalry:
                            this.unitCounts.cavalry,

                        totalArmy:
                            this.armySystem.getTotalArmy(),

                        activeArmy:
                            this.armySystem.getActiveArmy(),

                        visibleModels:
                            this.soldiers.length,

                        wallHealth:
                            this.fortress.health,

                        maxWallHealth:
                            this.fortress.maxHealth,

                        particles:
                            this.effectsSystem.activeParticles,

                        elapsed:
                            this.siegeSystem.formatTime()
                    });
                }
            };

            this.events.once("shutdown", () => {

                delete window.siegeTest;
            });
        }

    }

    update(time, delta) {

        if (!this.combatSystem) return;

        if (this.finished) return;

        this.siegeSystem.update(time);

        this.combatSystem.update(time, delta);

        this.sultan.update(time);

        this.flags.forEach(flag => {

            flag.update(time);
        });
    }

    createUI() {

        const gold = "#e6c47a";

        this.add.text(
            360, 32,
            "İSTANBUL'UN FETHİ",
            {
                fontFamily: "Georgia",
                fontSize: "34px",
                fontStyle: "bold",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.add.text(
            360, 70,
            "1453 • CANLI KUŞATMA",
            {
                fontFamily: "Georgia",
                fontSize: "16px",
                color: "#b9b7a6"
            }
        ).setOrigin(0.5).setDepth(2000);

        const panel = this.add.graphics();

        panel.fillStyle(0x29352a);

        panel.fillRoundedRect(
            30, 95, 660, 70, 8
        );

        panel.lineStyle(2, 0x9d8146);

        panel.strokeRoundedRect(
            30, 95, 660, 70, 8
        );

        panel.setDepth(2000);

        this.add.text(
            360, 113,
            "♛ FATİH SULTAN MEHMET ♛",
            {
                fontFamily: "Georgia",
                fontSize: "16px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2001);

        this.leaderText = this.add.text(
            360, 143,
            "",
            {
                fontFamily: "Arial",
                fontSize: "20px",
                fontStyle: "bold",
                color: "#ffffff"
            }
        ).setOrigin(0.5).setDepth(2001);

        // Sur dayanıklılığı
        this.wallText = this.add.text(
            360, 182,
            "",
            {
                fontSize: "16px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.wallBar = this.add.graphics();

        this.wallBar.setDepth(2000);

        // Asker sayaçları
        this.unitText = this.add.text(
            360, 750,
            "",
            {
                fontFamily: "Arial",
                fontSize: "19px",
                color: "#ffffff"
            }
        ).setOrigin(0.5).setDepth(2000);

        // Beğeni göstergesi
        this.likeText = this.add.text(
            360, 788,
            "",
            {
                fontFamily: "Arial",
                fontSize: "17px",
                color: "#ff8195"
            }
        ).setOrigin(0.5).setDepth(2000);

        this.likeBar = this.add.graphics();

        this.likeBar.setDepth(2000);

        // Bildirimler
        this.notificationText = this.add.text(
            360, 835,
            "Kuşatma başladı!",
            {
                fontFamily: "Arial",
                fontSize: "16px",
                color: gold,
                wordWrap: { width: 650 }
            }
        ).setOrigin(0.5).setDepth(2000);

        // Liderlik tablosu
        this.add.text(
            360, 868,
            "EN BÜYÜK DESTEKÇİLER",
            {
                fontFamily: "Georgia",
                fontSize: "19px",
                color: gold
            }
        ).setOrigin(0.5).setDepth(2000);

        this.rankingText = this.add.text(
            45, 888,
            "",
            {
                fontFamily: "Arial",
                fontSize: "15px",
                color: "#e5e4da",
                lineSpacing: 3
            }
        ).setDepth(2000);

        this.testUserText = this.add.text(
            360, 955,
            "",
            {
                fontSize: "15px",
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

        this.createButton(
            180, 1030, 300,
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
            540, 1030, 300,
            "GÜL +5",
            0x922e30,
            () => this.sendTestGift("rose")
        );

        this.createButton(
            180, 1080, 300,
            "DONUT - TOP",
            0x76603b,
            () => this.sendTestGift("donut")
        );

        this.createButton(
            540, 1080, 300,
            "BEĞENİ +1",
            0x963b58,
            () => this.sendTestLikes(1)
        );

        this.createButton(
            180, 1130, 300,
            "BEĞENİ +10",
            0x963b58,
            () => this.sendTestLikes(10)
        );

        this.createButton(
            540, 1130, 300,
            "PARFÜM +5 SİPAHİ",
            0x315b48,
            () => this.sendTestGift("perfume")
        );

        this.createButton(
            180, 1180, 300,
            "ŞAHİ TOPU",
            0x76603b,
            () => this.sendTestGift("universe")
        );

        this.createButton(
            540, 1180, 300,
            "SIFIRLA",
            0x3c4c3c,
            () => this.scene.restart()
        );

        this.siegeTimerText = this.add.text(

            360,
            1215,

            "Kuşatma: 00:00:00 | Aktif asker: 0",

            {
                fontFamily: "Arial",
                fontSize: "15px",
                color: "#e6c47a"
            }

        ).setOrigin(0.5).setDepth(2000);
    }

    createButton(x, y, width, label, color, callback) {

        const bg = this.add.rectangle(
            x, y, width, 40, color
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
                fontSize: "15px",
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

    sendTestLikes(count) {

        this.likeSystem.handleLikes(
            this.testUsers[this.testUserIndex],
            count
        );
    }

    handleJoin(username) {

        if (this.finished) return;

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


    getFormationTiles(type) {

        const rows = {

            janissary: [
                1.5, 2.5, 3.5, 4.5, 5.5
            ],

            archer: [
                7, 8, 9
            ],

            cavalry: [
                6
            ]
        };

        const columns = [
            6, 7, 5, 8,
            4, 9, 3, 10,
            2, 11, 1, 12
        ];

        const tiles = [];

        for (const x of rows[type]) {

            for (const y of columns) {

                const key = `${x},${y}`;

                if (!this.occupiedTiles.has(key)) {

                    tiles.push({
                        x, y, key
                    });
                }
            }
        }

        return tiles;
    }




    spawnUnits(type, amount, username) {

        if (this.finished) return;

        if (!Object.hasOwn(this.unitCounts, type)) {
            return;
        }

        if (
            !Number.isSafeInteger(amount) ||
            amount < 1
        ) {
            return;
        }

        if (!Number.isSafeInteger(
            this.unitCounts[type] + amount
        )) {
            return;
        }

        // Gerçek asker sayısı
        this.unitCounts[type] += amount;

        const tiles = this.getFormationTiles(type);

        const visualCount =
            this.armySystem.getVisualCount(type);

        const typeCapacity = Math.max(

            0,

            this.armySystem.visualLimits[type]
            - visualCount
        );

        const globalCapacity = Math.max(

            0,

            GAME_CONFIG.MAX_VISIBLE_SOLDIERS
            - this.soldiers.length
        );

        const spawnCount = Math.min(

            amount,

            typeCapacity,

            globalCapacity,

            tiles.length
        );

        for (let i = 0; i < spawnCount; i++) {

            const tile = tiles[i];

            this.occupiedTiles.add(tile.key);

            const soldier = new Soldier(

                this,

                11.5,

                tile.y,

                type,

                username
            );

            this.soldiers.push(soldier);

            soldier.container.setVisible(false);

            const delay =
                this.armySystem.getSpawnDelay(
                    tile.y
                );

            this.time.delayedCall(delay, () => {

                if (this.finished) return;

                soldier.container.setVisible(true);

                soldier.startMovement(
                    tile.x,
                    tile.y
                );
            });
        }

        // Görsel modeller arasında
        // gerçek asker sayısını paylaştır.
        this.armySystem.rebalance(type);

        // Büyük ordular için sur dengesini güncelle.
        this.siegeSystem.updateDifficulty();

        this.updateUI();
    }



    fireCannon(damage) {

        if (this.finished) return;

        const cannon = this.cannons[
            this.cannonIndex
        ];

        this.cannonIndex =
            (this.cannonIndex + 1)
            % this.cannons.length;

        const start = cannon.getMuzzlePosition();

        const target = toIso(
            0,
            Phaser.Math.Between(1, 12)
        );

        cannon.recoil();
        this.effectsSystem.smoke(
            start.x,
            start.y,
            10
        );

        this.createExplosion(
            start.x,
            start.y,
            6
        );

        const ball = this.add.circle(
            start.x,
            start.y,
            7,
            0x252525
        );

        ball.setDepth(1500);

        this.tweens.add({

            targets: ball,

            x: target.x,
            y: target.y - 35,

            scaleX: 0.6,
            scaleY: 0.6,

            duration: 650,

            onComplete: () => {

                ball.destroy();

                if (this.finished) return;

                this.fortress.takeDamage(damage);
                this.effectsSystem.wallImpact(

                    target.x,

                    target.y - 35,

                    4
                );

                this.createExplosion(
                    target.x,
                    target.y - 35,
                    20
                );

                this.cameras.main.shake(
                    180, 0.005
                );

                this.updateUI();

                if (this.fortress.health === 0) {

                    this.finishSiege();
                }
            }
        });
    }

    createExplosion(x, y, count = 18) {

        const colors = [
            0xf4cc65,
            0xe98a32,
            0xb84624,
            0x777777
        ];

        for (let i = 0; i < count; i++) {

            const particle = this.add.circle(
                x,
                y,
                Phaser.Math.Between(3, 9),
                Phaser.Utils.Array.GetRandom(colors)
            );

            particle.setDepth(1600);

            this.tweens.add({

                targets: particle,

                x: x + Phaser.Math.Between(-55, 55),
                y: y + Phaser.Math.Between(-65, 25),

                alpha: 0,

                scaleX: 0.2,
                scaleY: 0.2,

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

        this.rankingText.setText(

            this.leaderboard.getTop(3)

                .map((player, index) => {

                    return `${index + 1}. @${player.username}`
                        + ` — ${player.coins} jeton`;

                }).join("\n")
        );
    }

    updateUI() {

        this.unitText.setText(

            `Yeniçeri: ${this.unitCounts.janissary.toLocaleString("tr-TR")
            }`

            + ` | Okçu: ${this.unitCounts.archer.toLocaleString("tr-TR")
            }`

            + ` | Sipahi: ${this.unitCounts.cavalry.toLocaleString("tr-TR")
            }`
        );

        const percentage =
            this.fortress.getPercentage();

        this.wallText.setText(

            `SUR: ${this.fortress.health.toLocaleString("tr-TR")}`
            + ` / ${this.fortress.maxHealth.toLocaleString("tr-TR")}`
        );

        this.wallBar.clear();

        this.wallBar.fillStyle(0x303a31);

        this.wallBar.fillRoundedRect(
            40, 198, 640, 12, 6
        );

        if (percentage > 0) {

            this.wallBar.fillStyle(
                percentage > 0.5
                    ? 0xc6a458
                    : 0xb83d35
            );

            this.wallBar.fillRect(
                40, 198,
                640 * percentage, 12
            );
        }

        // Beğeni bilgileri
        const likes = this.likeSystem.totalLikes;

        const remaining =
            this.likeSystem.remainingLikes;

        this.likeText.setText(

            `♥ ${likes.toLocaleString("tr-TR")} beğeni`
            + ` | Sonraki okçu: ${remaining}/10`
        );

        this.likeBar.clear();

        this.likeBar.fillStyle(0x303a31);

        this.likeBar.fillRoundedRect(
            100, 803, 520, 12, 6
        );

        const progress =
            this.likeSystem.getProgress();

        if (progress > 0) {

            this.likeBar.fillStyle(0xd84b62);

            this.likeBar.fillRect(
                100, 803,
                520 * progress, 12
            );
        }
    }

    showNotification(message) {

        this.notificationText.setText(message);
    }

    finishSiege() {

        this.finished = true;

        this.soldiers.forEach(soldier => {

            soldier.stopMovement();
        });

        this.fortress.destroy();

        this.showNotification(
            "İSTANBUL FETHEDİLDİ!"
        );

        this.add.text(
            360, 450,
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
