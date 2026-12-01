
import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Fortress {

    constructor(scene) {

        this.scene = scene;

        this.maxHealth = GAME_CONFIG.WALL_HEALTH;
        this.health = this.maxHealth;

        this.parts = [];

        this.create();
        this.damageStage = 0;

        this.damageGraphics =
            this.scene.add.graphics();

        this.damageGraphics.setDepth(323);
    }

    create() {

        for (let y = 0; y < GAME_CONFIG.MAP_SIZE; y++) {

            const isTower = [0, 5, 8, 13].includes(y);

            this.createWall(y, isTower);
        }

        this.createGate();
    }

    createWall(y, isTower) {

        const p = toIso(GAME_CONFIG.WALL_X, y);

        const width = GAME_CONFIG.TILE_WIDTH * p.scale;

        const height = isTower ? 100 : 65;

        const left = p.x - width / 2;
        const right = p.x + width / 2;

        const top = p.y - height;

        const g = this.scene.add.graphics();

        // Ön yüz
        g.fillStyle(0xb0a58e);

        g.fillRect(
            left, top,
            width + 1, height
        );

        // Üst yüz
        g.fillStyle(0xd5c9af);

        g.fillPoints([
            { x: left, y: top },
            { x: left + 8, y: top - 8 },
            { x: right + 8, y: top - 8 },
            { x: right, y: top }
        ], true);

        // Taş derzleri
        g.lineStyle(1, 0x756e60, 0.7);

        for (let h = 0; h < height; h += 12) {

            g.lineBetween(
                left, top + h,
                right, top + h
            );

            const offset = h % 24 === 0
                ? 0.3 : 0.7;

            g.lineBetween(
                left + width * offset,
                top + h,
                left + width * offset,
                Math.min(top + h + 12, p.y)
            );
        }

        // Mazgallar
        g.fillStyle(0xc9bda3);

        g.fillRect(left, top - 10, 9, 11);

        g.fillRect(
            right - 9,
            top - 10,
            9, 11
        );

        // Kule penceresi
        if (isTower) {

            g.fillStyle(0x3f3c34);

            g.fillRect(
                p.x - 3,
                top + 20,
                6, 20
            );
        }

        g.setDepth(p.y + (isTower ? 1 : 0));

        this.parts.push(g);
    }

    createGate() {

        const p = toIso(0, 6.5);

        const g = this.scene.add.graphics();

        // Kemerli giriş
        g.fillStyle(0x34271d);

        g.fillRect(
            p.x - 24,
            p.y - 40,
            48, 40
        );

        g.fillCircle(
            p.x,
            p.y - 40,
            24
        );

        // Ahşap kapı
        g.fillStyle(0x65452d);

        g.fillRect(
            p.x - 20,
            p.y - 38,
            40, 38
        );

        g.fillCircle(
            p.x,
            p.y - 38,
            20
        );

        g.lineStyle(1, 0x34271d);

        for (let i = -15; i <= 15; i += 5) {

            g.lineBetween(
                p.x + i,
                p.y - 40,
                p.x + i,
                p.y
            );
        }

        // Demir kuşaklar
        g.lineStyle(4, 0x55534c);

        g.lineBetween(
            p.x - 20, p.y - 12,
            p.x + 20, p.y - 12
        );

        g.lineBetween(
            p.x - 20, p.y - 29,
            p.x + 20, p.y - 29
        );

        g.setDepth(p.y + 2);

        this.parts.push(g);
    }

    takeDamage(amount) {

        this.health = Math.max(
            0,
            this.health - amount
        );

        this.updateDamageVisuals();

        return this.health;
    }


    updateDamageVisuals() {

        const ratio = this.getPercentage();

        let stage = 0;

        if (ratio <= 0.75) stage = 1;

        if (ratio <= 0.50) stage = 2;

        if (ratio <= 0.25) stage = 3;

        // Oluşan çatlaklar kendiliğinden kaybolmaz.
        stage = Math.max(
            stage,
            this.damageStage
        );

        if (stage === this.damageStage) {
            return;
        }

        this.damageStage = stage;

        const g = this.damageGraphics;

        g.clear();

        const crackPositions = [
            2, 7, 11,
            4, 9, 12,
            1, 5, 10
        ];

        for (let i = 0; i < stage * 3; i++) {

            const p = toIso(
                0,
                crackPositions[i]
            );

            const x = p.x;

            const y = p.y - 55;

            g.lineStyle(
                2 + stage * 0.4,
                0x51483b,
                0.9
            );

            g.beginPath();

            g.moveTo(x, y);

            g.lineTo(x - 5, y + 12);

            g.lineTo(x + 3, y + 23);

            g.lineTo(x - 6, y + 35);

            g.lineTo(x - 2, y + 50);

            g.strokePath();

            // Yan çatlak
            g.lineStyle(1.5, 0x51483b);

            g.lineBetween(
                x + 3, y + 23,
                x + 12, y + 30
            );

            if (stage >= 2) {

                g.fillStyle(
                    0x4d4438,
                    0.25
                );

                g.fillEllipse(
                    x,
                    p.y - 18,
                    16,
                    20
                );
            }

            if (stage === 3) {

                this.scene.effectsSystem?.smoke(

                    x,
                    p.y - 40,
                    5
                );
            }
        }
    }


    getPercentage() {

        return this.health / this.maxHealth;
    }

    destroy() {

        this.parts.forEach(
            part => part.destroy()
        );

        this.parts = [];

        this.damageGraphics?.destroy();
    }
}
