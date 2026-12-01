
import Phaser from "phaser";
import { GAME_CONFIG } from "../config/GameConfig.js";
import { toIso } from "../systems/Isometric.js";

export default class Terrain {

    constructor(scene) {

        this.scene = scene;

        this.create();
    }

    create() {

        const g = this.scene.add.graphics();

        g.setDepth(-1000);

        const random =
            new Phaser.Math.RandomDataGenerator(
                ["istanbul-day-3"]
            );

        const colors = [
            0x69864b,
            0x759354,
            0x617e46,
            0x7c9958
        ];

        const size = GAME_CONFIG.MAP_SIZE;

        for (let x = 0; x < size; x++) {

            for (let y = 0; y < size; y++) {

                const points = [
                    toIso(x - 0.5, y - 0.5),
                    toIso(x - 0.5, y + 0.5),
                    toIso(x + 0.5, y + 0.5),
                    toIso(x + 0.5, y - 0.5)
                ];

                const isRoad = y === 6 || y === 7;

                g.fillStyle(
                    isRoad
                        ? 0xa48b60
                        : random.pick(colors)
                );

                g.fillPoints(points, true);

                g.lineStyle(0.5, 0x405936, 0.2);
                g.strokePoints(points, true);

                if (!isRoad) {

                    const p = toIso(x, y);

                    for (let i = 0; i < 5; i++) {

                        const dx = random.between(-10, 10);
                        const dy = random.between(-8, 8);

                        g.lineStyle(1, 0x405d30, 0.5);

                        g.lineBetween(
                            p.x + dx,
                            p.y + dy,
                            p.x + dx + 2,
                            p.y + dy - 4
                        );
                    }
                }
            }
        }

        const trees = [
            [2, 0],
            [4, 0],
            [8, 0],
            [11, 0],
            [2, 13],
            [5, 13],
            [9, 13],
            [12, 13]
        ];

        trees.forEach(([x, y]) => {
            this.createTree(x, y);
        });
    }

    createTree(x, y) {

        const p = toIso(x, y);

        const tree = this.scene.add.container(
            p.x,
            p.y
        );

        const g = this.scene.add.graphics();

        g.fillStyle(0x000000, 0.2);
        g.fillEllipse(5, 3, 34, 13);

        g.fillStyle(0x62452e);
        g.fillRect(-4, -28, 8, 28);

        g.fillStyle(0x355b35);
        g.fillCircle(-10, -32, 15);

        g.fillStyle(0x426d3d);
        g.fillCircle(10, -34, 15);

        g.fillStyle(0x547f45);
        g.fillCircle(0, -47, 19);

        tree.add(g);

        tree.setScale(p.scale);
        tree.setDepth(p.y);
    }
}
