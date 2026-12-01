
import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Terrain {

    constructor(scene) {

        this.scene = scene;

        this.graphics = scene.add.graphics();

        this.graphics.setDepth(-100);

        this.create();
    }

    create() {

        const g = this.graphics;

        const width = GAME_CONFIG.WIDTH;

        const top = GAME_CONFIG.ORIGIN_Y;

        const bottom = top +
            GAME_CONFIG.MAP_SIZE *
            GAME_CONFIG.TILE_HEIGHT;

        // Ana savaş alanı
        g.fillStyle(0x71864d);

        g.fillRect(
            0,
            top - 15,
            width,
            bottom - top + 15
        );

        this.drawGround();

        this.drawRoad();

        this.drawDetails();
    }

    drawGround() {

        const g = this.graphics;

        const tileWidth =
            GAME_CONFIG.TILE_WIDTH;

        const tileHeight =
            GAME_CONFIG.TILE_HEIGHT;

        for (
            let x = 0;
            x < GAME_CONFIG.MAP_SIZE;
            x++
        ) {

            for (
                let y = 0;
                y < GAME_CONFIG.MAP_SIZE;
                y++
            ) {

                const p = toIso(x, y);

                const color =
                    (x + y) % 2 === 0
                        ? 0x71864d
                        : 0x758b50;

                g.fillStyle(color);

                g.fillRect(

                    p.x - tileWidth / 2,

                    p.y - tileHeight / 2,

                    tileWidth + 1,

                    tileHeight + 1
                );

                g.lineStyle(
                    1,
                    0x536b3d,
                    0.10
                );

                g.strokeRect(

                    p.x - tileWidth / 2,

                    p.y - tileHeight / 2,

                    tileWidth,

                    tileHeight
                );
            }
        }
    }

    drawRoad() {

        const g = this.graphics;

        const center =
            GAME_CONFIG.WIDTH / 2;

        const top =
            GAME_CONFIG.ORIGIN_Y;

        const bottom =
            top +
            GAME_CONFIG.MAP_SIZE *
            GAME_CONFIG.TILE_HEIGHT;

        g.fillStyle(0x9b8a61);

        g.fillPoints([

            { x: center - 40, y: top },

            { x: center + 40, y: top },

            { x: center + 75, y: bottom },

            { x: center - 75, y: bottom }

        ], true);

        g.lineStyle(2, 0xb1a17a, 0.45);

        g.lineBetween(
            center - 40,
            top,
            center - 75,
            bottom
        );

        g.lineBetween(
            center + 40,
            top,
            center + 75,
            bottom
        );
    }

    drawDetails() {

        const g = this.graphics;

        for (let i = 0; i < 180; i++) {

            const x = Math.random() *
                GAME_CONFIG.WIDTH;

            const y =
                GAME_CONFIG.ORIGIN_Y +
                Math.random() * 400;

            if (Math.abs(x - 360) < 75) {
                continue;
            }

            g.fillStyle(
                0x425c32,
                0.30
            );

            g.fillEllipse(
                x,
                y,
                3 + Math.random() * 6,
                2 + Math.random() * 3
            );
        }
    }

    destroy() {

        this.graphics.destroy();
    }
}
