
import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Fortress {

    constructor(scene) {

        this.scene = scene;

        this.maxHealth =
            GAME_CONFIG.WALL_HEALTH;

        this.health = this.maxHealth;

        this.parts = [];

        this.sections = [];

        this.damageStage = 0;

        this.destroyedSections = 0;

        this.damageGraphics =
            scene.add.graphics();

        this.damageGraphics.setDepth(325);

        this.rubbleGraphics =
            scene.add.graphics();

        this.rubbleGraphics.setDepth(319);

        this.create();
    }

    create() {

        for (
            let y = 0;
            y < GAME_CONFIG.MAP_SIZE;
            y++
        ) {

            const isTower =
                [0, 5, 8, 13].includes(y);

            this.createWall(y, isTower);
        }

        this.createGate();
    }

    createWall(y, isTower) {

        const p = toIso(0, y);

        const width =
            GAME_CONFIG.TILE_WIDTH + 1;

        const height =
            isTower ? 105 : 68;

        const left = p.x - width / 2;

        const top = p.y - height;

        const g = this.scene.add.graphics();

        // Surun ön yüzü
        g.fillStyle(
            isTower ? 0xa49a84 : 0xb3a88e
        );

        g.fillRect(
            left,
            top,
            width,
            height
        );

        // Üst yüzey
        g.fillStyle(0xd1c5a9);

        g.fillRect(
            left,
            top,
            width,
            7
        );

        // Taş derzleri
        g.lineStyle(
            1,
            0x756d5e,
            0.65
        );

        for (
            let row = 0;
            row < height;
            row += 13
        ) {

            g.lineBetween(

                left,
                top + row,

                left + width,
                top + row
            );

            const offset =
                row % 26 === 0 ? 0 : 10;

            for (
                let col = offset;
                col < width;
                col += 20
            ) {

                g.lineBetween(

                    left + col,
                    top + row,

                    left + col,
                    Math.min(
                        p.y,
                        top + row + 13
                    )
                );
            }
        }

        // Mazgallar
        g.fillStyle(0xc5b99e);

        for (let i = 0; i < 3; i++) {

            g.fillRect(

                left + i * width / 3,

                top - 10,

                width / 5,

                12
            );
        }

        if (isTower) {

            g.fillStyle(0x514b40);

            g.fillRect(
                p.x - 3,
                top + 25,
                6,
                18
            );
        }

        g.setDepth(
            p.y + (isTower ? 1 : 0)
        );

        this.parts.push(g);

        this.sections.push({

            index: y,

            graphics: g,

            x: p.x,

            y: p.y,

            width,

            height,

            isTower,

            destroyed: false
        });
    }

    createGate() {

        const p = toIso(0, 6.5);

        const g = this.scene.add.graphics();

        g.fillStyle(0x49372a);

        g.fillRect(
            p.x - 29,
            p.y - 48,
            58,
            48
        );

        g.fillEllipse(
            p.x,
            p.y - 48,
            58,
            32
        );

        g.lineStyle(3, 0x261f19);

        for (let i = -24; i <= 24; i += 8) {

            g.lineBetween(

                p.x + i,

                p.y - 48,

                p.x + i,

                p.y
            );
        }

        g.lineStyle(5, 0x77715e);

        g.lineBetween(
            p.x - 29,
            p.y - 30,
            p.x + 29,
            p.y - 30
        );

        g.setDepth(p.y + 2);

        this.gate = g;

        this.gateDestroyed = false;

        this.parts.push(g);
    }

    takeDamage(amount) {

        if (
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            return this.health;
        }

        this.health = Math.max(
            0,
            this.health - amount
        );

        this.updateDamageVisuals();

        return this.health;
    }

    getPercentage() {

        return this.health / this.maxHealth;
    }

    updateDamageVisuals() {

        const ratio = this.getPercentage();

        let stage = 0;

        if (ratio <= 0.75) stage = 1;

        if (ratio <= 0.50) stage = 2;

        if (ratio <= 0.25) stage = 3;

        stage = Math.max(
            stage,
            this.damageStage
        );

        this.damageStage = stage;

        // Önce orta bölümler, sonra kuleler
        const collapseOrder = [

            6, 7, 4, 9,

            3, 10, 2, 11,

            1, 12, 5, 8,

            0, 13
        ];

        const targetDestroyed =
            ratio === 0
                ? 14
                : Math.floor(
                    Math.max(0, 0.75 - ratio) /
                    0.75 * 14
                );

        while (
            this.destroyedSections <
            targetDestroyed
        ) {

            const index =
                collapseOrder[
                this.destroyedSections
                ];

            this.collapseSection(index);

            this.destroyedSections++;
        }

        if (
            ratio <= 0.50 &&
            !this.gateDestroyed
        ) {

            this.collapseGate();
        }

        this.drawCracks();
    }

    drawCracks() {

        const g = this.damageGraphics;

        g.clear();

        if (this.damageStage === 0) return;

        const positions = [
            2, 7, 11,
            4, 9, 12,
            1, 5, 10
        ];

        for (
            let i = 0;
            i < this.damageStage * 3;
            i++
        ) {

            const section =
                this.sections[positions[i]];

            if (!section || section.destroyed) {
                continue;
            }

            const x = section.x;

            const y = section.y - 55;

            g.lineStyle(
                2 + this.damageStage * 0.4,
                0x51483b
            );

            g.beginPath();

            g.moveTo(x, y);

            g.lineTo(x - 5, y + 12);

            g.lineTo(x + 3, y + 23);

            g.lineTo(x - 6, y + 35);

            g.lineTo(x - 2, y + 50);

            g.strokePath();
        }
    }

    collapseSection(index) {

        const section = this.sections[index];

        if (!section || section.destroyed) {
            return;
        }

        section.destroyed = true;

        const g = section.graphics;

        // Yıkılma animasyonu
        this.scene.tweens.add({

            targets: g,

            y: 28,

            alpha: 0,

            duration: 500,

            ease: "Cubic.In",

            onComplete: () => {

                g.setVisible(false);
            }
        });

        this.scene.effectsSystem?.wallImpact(

            section.x,

            section.y - 30,

            4
        );

        this.scene.effectsSystem?.smoke(

            section.x,

            section.y - 20,

            12
        );

        this.drawRubble(
            section.x,
            section.y
        );
    }

    collapseGate() {

        if (this.gateDestroyed) return;

        this.gateDestroyed = true;

        this.scene.tweens.add({

            targets: this.gate,

            y: 30,

            alpha: 0,

            duration: 650,

            onComplete: () => {

                this.gate.setVisible(false);
            }
        });

        this.scene.effectsSystem?.wallImpact(
            360,
            GAME_CONFIG.ORIGIN_Y - 20,
            4
        );

        this.drawRubble(
            360,
            GAME_CONFIG.ORIGIN_Y
        );

        this.scene.cameras.main.shake(
            200,
            0.003
        );
    }

    drawRubble(x, y) {

        const g = this.rubbleGraphics;

        const colors = [
            0x847a68,
            0xa99c83,
            0xc0b49a
        ];

        for (let i = 0; i < 12; i++) {

            const dx =
                Math.random() * 46 - 23;

            const dy =
                Math.random() * 18 - 4;

            const size =
                3 + Math.random() * 8;

            g.fillStyle(
                colors[i % colors.length]
            );

            g.fillPoints([

                { x: x + dx, y: y + dy },

                {
                    x: x + dx + size,
                    y: y + dy - size / 2
                },

                {
                    x: x + dx + size + 2,
                    y: y + dy + size / 2
                },

                {
                    x: x + dx - 2,
                    y: y + dy + size
                }

            ], true);
        }
    }

    destroy() {

        // Fetih sonunda kalan surları da yık.
        this.health = 0;

        this.updateDamageVisuals();
    }
}
