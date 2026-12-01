
import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Fortress {

    constructor(scene) {

        this.scene = scene;

        this.maxHealth = GAME_CONFIG.WALL_HEALTH;
        this.health = this.maxHealth;

        this.parts = [];

        this.create();
    }

    create() {

        for (let y = 0; y < GAME_CONFIG.MAP_SIZE; y++) {

            const isTower = [0, 5, 8, 13].includes(y);
            const isGate = y === 6 || y === 7;

            this.createWall(
                GAME_CONFIG.WALL_X,
                y,
                isTower,
                isGate
            );
        }
    }

    createWall(x, y, isTower, isGate) {

        const p = toIso(x, y);

        const width = isTower ? 29 : 24;
        const depth = isTower ? 15 : 12;
        const height = isTower ? 105 : 72;

        const g = this.scene.add.graphics();

        // Gölge
        g.fillStyle(0x000000, 0.18);
        g.fillEllipse(
            p.x + 8,
            p.y + 7,
            width * 2.2,
            depth * 2
        );

        // Sol duvar yüzeyi
        g.fillStyle(0x81796b);

        g.fillPoints([
            { x: p.x - width, y: p.y },
            { x: p.x, y: p.y + depth },
            { x: p.x, y: p.y + depth - height },
            { x: p.x - width, y: p.y - height }
        ], true);

        // Sağ duvar yüzeyi
        g.fillStyle(0xb0a58e);

        g.fillPoints([
            { x: p.x, y: p.y + depth },
            { x: p.x + width, y: p.y },
            { x: p.x + width, y: p.y - height },
            { x: p.x, y: p.y + depth - height }
        ], true);

        // Üst yüzey
        g.fillStyle(0xd5c9af);

        g.fillPoints([
            { x: p.x, y: p.y - height - depth },
            { x: p.x + width, y: p.y - height },
            { x: p.x, y: p.y - height + depth },
            { x: p.x - width, y: p.y - height }
        ], true);

        // Taş sıraları
        g.lineStyle(1, 0x655e52, 0.65);

        for (let h = 10; h < height; h += 12) {

            g.lineBetween(
                p.x - width,
                p.y - h,
                p.x,
                p.y + depth - h
            );

            g.lineBetween(
                p.x,
                p.y + depth - h,
                p.x + width,
                p.y - h
            );
        }

        // Dikey taş derzleri
        for (let h = 0; h < height - 12; h += 12) {

            const offset = h % 24 === 0
                ? 0.33
                : 0.66;

            const leftX = p.x - width * offset;
            const leftY = p.y
                + depth * (1 - offset) - h;

            g.lineBetween(
                leftX, leftY,
                leftX, leftY - 12
            );

            const rightX = p.x + width * offset;
            const rightY = p.y
                + depth * (1 - offset) - h;

            g.lineBetween(
                rightX, rightY,
                rightX, rightY - 12
            );
        }

        // Üst mazgallar
        for (let i = 0; i < 3; i++) {

            const t = (i + 0.5) / 3;

            const bx = p.x - width + width * t;
            const by = p.y - height + depth * t;

            g.fillStyle(0x938976);
            g.fillRect(bx - 4, by - 11, 8, 12);

            g.fillStyle(0xc9bda3);
            g.fillRect(bx - 4, by - 12, 8, 3);

            const rx = p.x + width * t;
            const ry = p.y - height + depth * (1 - t);

            g.fillStyle(0xb7aa90);
            g.fillRect(rx - 4, ry - 11, 8, 12);

            g.fillStyle(0xe0d3b8);
            g.fillRect(rx - 4, ry - 12, 8, 3);
        }

        // Şehir kapısı
        if (isGate) {

            const gx = p.x - width / 2;
            const gy = p.y + depth / 2;

            g.fillStyle(0x34271d);

            g.fillRect(
                gx - 9,
                gy - 36,
                18,
                36
            );

            g.fillCircle(
                gx,
                gy - 36,
                9
            );

            g.fillStyle(0x65452d);

            g.fillRect(
                gx - 7,
                gy - 34,
                14,
                34
            );

            g.lineStyle(1, 0x34271d);

            for (let i = -5; i <= 5; i += 5) {
                g.lineBetween(
                    gx + i,
                    gy - 33,
                    gx + i,
                    gy
                );
            }

            g.lineStyle(3, 0x55534c);

            g.lineBetween(
                gx - 7, gy - 10,
                gx + 7, gy - 10
            );
        }

        // Kule pencereleri
        if (isTower) {

            g.fillStyle(0x3f3c34);

            g.fillRect(
                p.x - 15,
                p.y - 78,
                5,
                16
            );

            g.fillRect(
                p.x + 12,
                p.y - 70,
                5,
                16
            );
        }

        g.setDepth(p.y);

        this.parts.push(g);
    }

    takeDamage(amount) {

        this.health = Math.max(
            0,
            this.health - amount
        );

        return this.health;
    }

    getPercentage() {
        return this.health / this.maxHealth;
    }

    destroy() {
        this.parts.forEach(part => part.destroy());
        this.parts = [];
    }
}
