
import Phaser from "phaser";
import Soldier from "../entities/Soldier.js";
import { toIso } from "../systems/Isometric.js";

export default class BattleScene extends Phaser.Scene {

    constructor() {
        super("BattleScene");
    }

    create() {
        this.soldiers = [];
        this.ottomanCount = 0;
        this.byzantineCount = 0;

        this.occupiedTiles = new Set();

        this.createMap();
        this.createWalls();
        this.createUI();

        this.spawnSoldier("ottoman", "Yeniçeri_1");
        this.spawnSoldier("ottoman", "Yeniçeri_2");

        this.spawnSoldier("byzantine", "Bizans_1");
        this.spawnSoldier("byzantine", "Bizans_2");
    }

    createMap() {
        const graphics = this.add.graphics();

        for (let x = 0; x < 10; x++) {
            for (let y = 0; y < 10; y++) {

                const p = toIso(x, y);

                const color = (x + y) % 2 === 0
                    ? 0x729653
                    : 0x648747;

                graphics.fillStyle(color, 1);
                graphics.lineStyle(1, 0x496536);

                graphics.beginPath();

                graphics.moveTo(p.x, p.y - 16);
                graphics.lineTo(p.x + 32, p.y);
                graphics.lineTo(p.x, p.y + 16);
                graphics.lineTo(p.x - 32, p.y);

                graphics.closePath();
                graphics.fillPath();
                graphics.strokePath();
            }
        }
    }

    createWalls() {
        for (let y = 0; y < 10; y++) {

            const p = toIso(5, y);

            const wall = this.add.graphics();

            wall.fillStyle(0x827c70);

            wall.fillPoints([
                { x: p.x - 32, y: p.y },
                { x: p.x, y: p.y + 16 },
                { x: p.x, y: p.y - 34 },
                { x: p.x - 32, y: p.y - 50 }
            ], true);

            wall.fillStyle(0xb7ae99);

            wall.fillPoints([
                { x: p.x, y: p.y + 16 },
                { x: p.x + 32, y: p.y },
                { x: p.x + 32, y: p.y - 50 },
                { x: p.x, y: p.y - 34 }
            ], true);

            wall.fillStyle(0xd3c9b4);

            wall.fillPoints([
                { x: p.x, y: p.y - 66 },
                { x: p.x + 32, y: p.y - 50 },
                { x: p.x, y: p.y - 34 },
                { x: p.x - 32, y: p.y - 50 }
            ], true);

            wall.setDepth(p.y);
        }
    }

    createUI() {

        this.add.text(
            360, 45,
            "İSTANBUL'UN FETHİ",
            {
                fontSize: "32px",
                fontStyle: "bold",
                color: "#e8c77c"
            }
        ).setOrigin(0.5).setDepth(1000);

        this.add.text(
            360, 85,
            "1453 • LIVE BATTLE",
            {
                fontSize: "18px",
                color: "#cbd5e1"
            }
        ).setOrigin(0.5).setDepth(1000);

        this.ottomanText = this.add.text(
            40, 125,
            "Osmanlı: 0",
            {
                fontSize: "22px",
                color: "#ff7777"
            }
        ).setDepth(1000);

        this.byzantineText = this.add.text(
            680, 125,
            "Bizans: 0",
            {
                fontSize: "22px",
                color: "#b8a0ff"
            }
        ).setOrigin(1, 0).setDepth(1000);

        this.createButton(
            190, 900,
            "KATIL",
            "#a52c2c",
            () => this.spawnSoldier(
                "ottoman",
                `Yeniçeri_${this.ottomanCount + 1}`
            )
        );

        this.createButton(
            530, 900,
            "BİZANS",
            "#59418c",
            () => this.spawnSoldier(
                "byzantine",
                `Bizans_${this.byzantineCount + 1}`
            )
        );

        this.add.text(
            360, 970,
            "Gün 1 — Test Modu",
            {
                fontSize: "16px",
                color: "#94a3b8"
            }
        ).setOrigin(0.5).setDepth(1000);
    }

    createButton(x, y, label, color, callback) {

        const button = this.add.text(
            x, y, label,
            {
                fontSize: "24px",
                fontStyle: "bold",
                color: "#ffffff",
                backgroundColor: color,
                padding: {
                    x: 45,
                    y: 18
                }
            }
        );

        button.setOrigin(0.5);
        button.setDepth(1000);

        button.setInteractive({
            useHandCursor: true
        });

        button.on("pointerdown", callback);

        button.on("pointerover", () => {
            button.setAlpha(0.8);
        });

        button.on("pointerout", () => {
            button.setAlpha(1);
        });
    }

    spawnSoldier(team, username) {

        const availableTiles = [];

        const startX = team === "ottoman" ? 0 : 6;
        const endX = team === "ottoman" ? 4 : 9;

        for (let x = startX; x <= endX; x++) {
            for (let y = 0; y < 10; y++) {

                const key = `${x},${y}`;

                if (!this.occupiedTiles.has(key)) {
                    availableTiles.push({ x, y, key });
                }
            }
        }

        if (availableTiles.length === 0) {
            console.log("Takımın alanı doldu.");
            return;
        }

        const tile = Phaser.Utils.Array.GetRandom(
            availableTiles
        );

        this.occupiedTiles.add(tile.key);

        const soldier = new Soldier(
            this,
            tile.x,
            tile.y,
            team,
            username
        );

        this.soldiers.push(soldier);

        if (team === "ottoman") {
            this.ottomanCount++;
        } else {
            this.byzantineCount++;
        }

        this.updateCounters();
    }

    updateCounters() {

        this.ottomanText.setText(
            `Osmanlı: ${this.ottomanCount}`
        );

        this.byzantineText.setText(
            `Bizans: ${this.byzantineCount}`
        );
    }
}
