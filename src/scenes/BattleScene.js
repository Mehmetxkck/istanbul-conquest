
import Phaser from "phaser";

import { GAME_CONFIG } from "../config/GameConfig.js";

import Terrain from "../world/Terrain.js";
import Fortress from "../world/Fortress.js";

import Sultan from "../entities/Sultan.js";
import Cannon from "../entities/Cannon.js";
import BattleFlag from "../entities/BattleFlag.js";

import ArmySystem from "../systems/ArmySystem.js";
import GiftSystem from "../systems/GiftSystem.js";
import LikeSystem from "../systems/LikeSystem.js";
import Leaderboard from "../systems/Leaderboard.js";
import CombatSystem from "../systems/CombatSystem.js";
import EffectsSystem from "../systems/EffectsSystem.js";
import SiegeSystem from "../systems/SiegeSystem.js";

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

        this.sultan = new Sultan(
            this,
            13,
            6.5
        );

        this.cannons = [

            new Cannon(this, 12, 2),

            new Cannon(this, 12, 11)
        ];

        this.cannonIndex = 0;

        this.flags = [

            new BattleFlag(this, 7, 0),

            new BattleFlag(this, 7, 13),

            new BattleFlag(this, 12, 0),

            new BattleFlag(this, 12, 13)
        ];

        this.armySystem = new ArmySystem(this);

        this.effectsSystem = new EffectsSystem(this);

        this.giftSystem = new GiftSystem(this);

        this.likeSystem = new LikeSystem(this);

        this.combatSystem = new CombatSystem(this);

        this.siegeSystem = new SiegeSystem(this);

        this.createUI();

        this.spawnUnits(
            "janissary",
            10,
            "Başlangıç"
        );

        this.updateUI();

        this.updateLeaderboard();

        this.createDebugTools();
    }

    update(time, delta) {

        if (!this.combatSystem) return;

        if (this.finished) return;

        this.armySystem.update(time);

        this.siegeSystem.update(time);

        this.combatSystem.update(time, delta);

        this.sultan.update(time);

        this.flags.forEach(flag => {

            flag.update(time);
        });
    }

    createText(x, y, text, size = 18, color = "#ffffff") {

        return this.add.text(

            x,
            y,
            text,

            {
                fontFamily: "Arial",
                fontSize: `${size}px`,
                fontStyle: "bold",
                color,
                stroke: "#17251b",
                strokeThickness: 3
            }

        ).setOrigin(0.5).setDepth(2000);
    }

    createUI() {

        this.add.rectangle(

            360, 102,

            720, 204,

            0x18251e

        ).setDepth(1900);

        this.add.rectangle(

            360, 1010,

            720, 540,

            0x18251e

        ).setDepth(1900);

        this.createText(

            360, 32,

            "İSTANBUL'UN FETHİ",

            32,

            "#f1ce79"
        );

        this.createText(

            360, 70,

            "1453 • TIKTOK LIVE",

            19,

            "#d5c6a1"
        );

        this.add.rectangle(

            360, 119,

            660, 54,

            0x304333

        ).setStrokeStyle(

            2, 0xa58a50

        ).setDepth(1950);

        this.leaderText = this.createText(

            360, 119,

            "♛ FATİH: Henüz belirlenmedi",

            19,

            "#f4d27b"
        );

        this.wallText = this.createText(

            360, 164,

            "",

            18
        );

        this.add.rectangle(

            360, 190,

            660, 14,

            0x4c302c

        ).setDepth(1950);

        this.wallBar = this.add.rectangle(

            30, 190,

            660, 14,

            0x61a65a

        ).setOrigin(0, 0.5).setDepth(1960);

        this.unitText = this.createText(

            360, 758,

            "",

            17,

            "#f3e6c7"
        );

        this.totalArmyText = this.createText(

            360, 782,

            "",

            14,

            "#b9d5ae"
        );

        this.likeText = this.createText(

            360, 809,

            "",

            16,

            "#f3b6bd"
        );

        this.add.rectangle(

            360, 828,

            660, 8,

            0x3c4940

        ).setDepth(1950);

        this.likeBar = this.add.rectangle(

            30, 828,

            660, 8,

            0xd35d7b

        ).setOrigin(0, 0.5).setDepth(1960);

        this.notificationText = this.createText(

            360, 851,

            "Kuşatma başladı!",

            16,

            "#f1ce79"
        );

        this.createText(

            360, 879,

            "EN BÜYÜK DESTEKÇİLER",

            17,

            "#f1ce79"
        );

        this.rankingText = this.add.text(

            45, 894,

            "",

            {
                fontFamily: "Arial",
                fontSize: "15px",
                color: "#ffffff",
                lineSpacing: 3
            }

        ).setDepth(2000);

        this.testUserText = this.createText(

            360, 963,

            "",

            15,

            "#b9d5ae"
        );

        this.createButton(

            180, 995, 320,

            "KULLANICI DEĞİŞTİR",

            0x405c45,

            () => {

                this.testUserIndex =

                    (this.testUserIndex + 1) %
                    this.testUsers.length;

                this.updateTestUser();
            }
        );

        this.createButton(

            540, 995, 320,

            "KATIL +1",

            0x405c45,

            () => {

                this.joinCounter++;

                this.handleJoin(
                    this.getTestUser() +
                    "_" +
                    this.joinCounter
                );
            }
        );

        this.createButton(

            180, 1040, 320,

            "GÜL +5 YENİÇERİ",

            0x9d383d,

            () => this.sendTestGift("rose")
        );

        this.createButton(

            540, 1040, 320,

            "DONUT • TOP",

            0x86633c,

            () => this.sendTestGift("donut")
        );

        this.createButton(

            180, 1085, 320,

            "PARFÜM +5 SİPAHİ",

            0x456e58,

            () => this.sendTestGift("perfume")
        );

        this.createButton(

            540, 1085, 320,

            "ASLAN • TOP",

            0x86633c,

            () => this.sendTestGift("lion")
        );

        this.createButton(

            180, 1130, 320,

            "UNIVERSE • TOP",

            0x72518b,

            () => this.sendTestGift("universe")
        );

        this.createButton(

            540, 1130, 320,

            "+10 BEĞENİ",

            0xa44464,

            () => this.sendTestLikes(10)
        );

        this.createButton(

            180, 1175, 320,

            "+100 BEĞENİ",

            0xa44464,

            () => this.sendTestLikes(100)
        );

        this.createButton(

            540, 1175, 320,

            "SIFIRLA",

            0x4d514d,

            () => this.scene.restart()
        );

        this.siegeTimerText = this.createText(

            360, 1215,

            "Kuşatma: 00:00:00",

            15,

            "#e6c47a"
        );

        this.createText(

            360, 1250,

            "Gün 6 • v0.6.0 • Test Modu",

            13,

            "#a4b0a0"
        );

        this.updateTestUser();
    }

    createButton(x, y, width, label, color, callback) {

        const button = this.add.rectangle(

            x, y,

            width, 37,

            color

        ).setDepth(2100);

        button.setStrokeStyle(
            1, 0xa8a08c, 0.5
        );

        button.setInteractive({
            useHandCursor: true
        });

        const text = this.createText(

            x, y,

            label,

            15

        ).setDepth(2101);

        button.on("pointerover", () => {

            button.setAlpha(0.8);
        });

        button.on("pointerout", () => {

            button.setAlpha(1);
        });

        button.on("pointerdown", callback);

        return {
            button,
            text
        };
    }

    getTestUser() {

        return this.testUsers[
            this.testUserIndex
        ];
    }

    updateTestUser() {

        this.testUserText.setText(

            `Test kullanıcısı: @${this.getTestUser()}`
        );
    }

    sendTestGift(giftId) {

        if (this.finished) return;

        this.giftSystem.handleGift(

            this.getTestUser(),

            giftId
        );
    }

    sendTestLikes(amount) {

        if (this.finished) return;

        this.likeSystem.handleLikes(

            this.getTestUser(),

            amount
        );
    }

    handleJoin(username) {

        if (this.finished) return;

        const name =
            this.armySystem.normalizeUsername(
                username
            );

        const key = name.toLowerCase();

        if (this.joinedPlayers.has(key)) {
            return;
        }

        this.joinedPlayers.add(key);

        this.spawnUnits(

            "janissary",

            1,

            name
        );

        this.showNotification(

            `${name} orduya katıldı!`
        );
    }

    spawnUnits(type, amount, username) {

        if (this.finished) return;

        if (!Object.hasOwn(
            this.unitCounts, type
        )) {
            return;
        }

        if (
            !Number.isSafeInteger(amount) ||
            amount < 1
        ) {
            return;
        }

        const newCount =
            this.unitCounts[type] + amount;

        if (!Number.isSafeInteger(newCount)) {
            return;
        }

        // Gerçek ordu sayısını artır.
        this.unitCounts[type] = newCount;

        // Yeni askerleri görsel giriş kuyruğuna al.
        this.armySystem.enqueue(

            type,

            amount,

            username
        );

        this.armySystem.rebalance(type);

        this.siegeSystem.updateDifficulty();

        this.updateUI();
    }

    fireCannon(damage) {

        if (this.finished) return;

        const cannon = this.cannons[

            this.cannonIndex %
            this.cannons.length
        ];

        this.cannonIndex++;

        const start =
            cannon.getMuzzlePosition();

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

        const ball = this.add.circle(

            start.x,

            start.y,

            7,

            0x343434

        ).setDepth(1500);

        const progress = {
            value: 0
        };

        this.tweens.add({

            targets: progress,

            value: 1,

            duration: 650,

            onUpdate: () => {

                const t = progress.value;

                const x = Phaser.Math.Linear(

                    start.x,

                    target.x,

                    t
                );

                const y = Phaser.Math.Linear(

                    start.y,

                    target.y - 35,

                    t

                ) - Math.sin(t * Math.PI) * 100;

                ball.setPosition(x, y);

                ball.setScale(1 - t * 0.4);
            },

            onComplete: () => {

                ball.destroy();

                if (this.finished) return;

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

                    180,

                    0.004
                );

                this.combatSystem.damageWall(
                    damage
                );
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

            this.effectsSystem.particle(

                x, y,

                {
                    radius:
                        Phaser.Math.Between(3, 9),

                    color:
                        Phaser.Utils.Array.GetRandom(
                            colors
                        ),

                    dx:
                        Phaser.Math.Between(-55, 55),

                    dy:
                        Phaser.Math.Between(-65, 25),

                    duration:
                        Phaser.Math.Between(300, 750)
                }
            );
        }
    }

    updateLeaderboard() {

        const leader =
            this.leaderboard.getLeader();

        if (leader) {

            const username =
                String(leader.username)
                    .replace(/^@+/, "");

            const coins =
                Number(leader.coins ?? 0);

            this.leaderText.setText(

                `♛ FATİH: @${username} | ` +
                `${coins.toLocaleString("tr-TR")} coin`
            );

            if (
                this.currentLeader !== username
            ) {

                this.currentLeader = username;

                this.sultan.setLeader(
                    username
                );
            }

        } else {

            this.leaderText.setText(

                "♛ FATİH: Henüz belirlenmedi"
            );
        }

        const top =
            this.leaderboard.getTop(3);

        const ranking = top.map(

            (player, index) => {

                const username =
                    String(player.username)
                        .replace(/^@+/, "");

                return (

                    `${index + 1}. @${username}` +

                    ` — ${Number(
                        player.coins ?? 0
                    ).toLocaleString("tr-TR")} coin`
                );
            }

        ).join("\n");

        this.rankingText.setText(

            ranking || "Henüz destekçi yok."
        );
    }

    updateUI() {

        if (!this.unitText) return;

        const jan =
            this.armySystem.getVisualCount(
                "janissary"
            );

        const arch =
            this.armySystem.getVisualCount(
                "archer"
            );

        const cav =
            this.armySystem.getVisualCount(
                "cavalry"
            );

        this.unitText.setText(

            `Yeniçeri: ${jan}/60` +

            ` | Okçu: ${arch}/36` +

            ` | Sipahi: ${cav}/12`
        );

        this.totalArmyText.setText(

            `Gerçek ordu: ${this.armySystem.getTotalArmy()
                .toLocaleString("tr-TR")
            }`

            + ` | Gelen: ${this.armySystem.getTotalPending()
                .toLocaleString("tr-TR")
            }`
        );

        this.wallText.setText(

            `SUR: ${this.fortress.health
                .toLocaleString("tr-TR")
            } / ${this.fortress.maxHealth
                .toLocaleString("tr-TR")
            }`
        );

        const ratio =
            this.fortress.getPercentage();

        this.wallBar.width =
            660 * Math.max(0, ratio);

        if (ratio > 0.5) {

            this.wallBar.setFillStyle(
                0x61a65a
            );

        } else if (ratio > 0.25) {

            this.wallBar.setFillStyle(
                0xd1a33e
            );

        } else {

            this.wallBar.setFillStyle(
                0xc94c42
            );
        }

        this.likeText.setText(

            `Beğeni: ${this.likeSystem.totalLikes
                .toLocaleString("tr-TR")
            }`

            + ` | Sonraki okçu: ${this.likeSystem.remainingLikes
            }/10`
        );

        this.likeBar.width =

            660 * this.likeSystem.getProgress();
    }

    showNotification(message) {

        this.notificationText?.setText(
            message
        );
    }

    finishSiege() {

        if (this.finished) return;

        this.finished = true;

        this.armySystem.clearPending();

        this.soldiers.forEach(soldier => {

            soldier.stopMovement();
        });

        this.fortress.destroy();

        this.updateUI();

        this.showNotification(

            "İstanbul fethedildi!"
        );

        this.time.delayedCall(750, () => {

            this.add.rectangle(

                360, 470,

                680, 160,

                0x17251b,

                0.92

            ).setStrokeStyle(

                3, 0xe6c47a

            ).setDepth(3000);

            this.createText(

                360, 445,

                "İSTANBUL FETHEDİLDİ!",

                35,

                "#f4d27b"

            ).setDepth(3001);

            this.createText(

                360, 500,

                this.currentLeader

                    ? `Fatih: @${this.currentLeader}`

                    : "Osmanlı ordusu zafere ulaştı!",

                22

            ).setDepth(3001);
        });
    }

    createDebugTools() {

        if (!import.meta.env.DEV) return;

        window.siegeTest = {

            army: (

                type,

                amount,

                username = "TestOrdusu"

            ) => {

                this.spawnUnits(

                    type,

                    amount,

                    username
                );
            },

            join: username => {

                this.handleJoin(username);
            },

            likes: (

                amount,

                username = "TestIzleyicisi"

            ) => {

                this.likeSystem.handleLikes(

                    username,

                    amount
                );
            },

            gift: (giftId, username) => {

                this.giftSystem.handleGift(

                    username,

                    giftId
                );
            },

            damage: amount => {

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

                    realJanissary:
                        this.unitCounts.janissary,

                    realArcher:
                        this.unitCounts.archer,

                    realCavalry:
                        this.unitCounts.cavalry,

                    visualJanissary:
                        this.armySystem
                            .getVisualCount("janissary"),

                    visualArcher:
                        this.armySystem
                            .getVisualCount("archer"),

                    visualCavalry:
                        this.armySystem
                            .getVisualCount("cavalry"),

                    totalArmy:
                        this.armySystem.getTotalArmy(),

                    visibleModels:
                        this.soldiers.length,

                    pending:
                        this.armySystem.getTotalPending(),

                    activeArmy:
                        this.armySystem.getActiveArmy(),

                    wallHealth:
                        this.fortress.health,

                    maxWallHealth:
                        this.fortress.maxHealth
                });
            },

            soldiers: () => {

                console.table(

                    this.soldiers.map(soldier => ({

                        username: soldier.username,

                        type: soldier.type,

                        state: soldier.state,

                        groupSize: soldier.groupSize
                    }))
                );
            }
        };

        this.events.once("shutdown", () => {

            delete window.siegeTest;
        });
    }
}
