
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

        const grassColors = [
            0x69864b,
            0x759354,
            0x617e46,
            0x7c9958
        ];

        const random = new Phaser.Math.RandomDataGenerator(
            ["istanbul-1453"]
        );

        for (let x = 0; x < GAME_CONFIG.MAP_SIZE; x++) {
            for (let y = 0; y < GAME_CONFIG.MAP_SIZE; y++) {

                const p = toIso(x, y);

                const isRoad = y === 6 || y === 7;

                const color = isRoad
                    ? 0xa48b60
                    : random.pick(grassColors);

                g.fillStyle(color, 1);

                g.fillPoints([
                    { x: p.x, y: p.y - 12 },
                    { x: p.x + 24, y: p.y },
                    { x: p.x, y: p.y + 12 },
                    { x: p.x - 24, y: p.y }
                ], true);

                g.lineStyle(0.5, 0x405936, 0.25);

                g.strokePoints([
                    { x: p.x, y: p.y - 12 },
                    { x: p.x + 24, y: p.y },
                    { x: p.x, y: p.y + 12 },
                    { x: p.x - 24, y: p.y }
                ], true);

                if (!isRoad) {

                    for (let i = 0; i < 4; i++) {

                        const dx = random.between(-12, 12);
                        const dy = random.between(-5, 5);

                        g.lineStyle(1, 0x405d30, 0.45);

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
            [0, 0], [1, 0], [3, 0],
            [0, 12], [0, 13], [3, 13],
            [12, 1], [13, 3], [13, 12]
        ];

        trees.forEach(([x, y]) => {
            this.createTree(x, y);
        });

        const rocks = [
            [2, 1], [4, 12],
            [8, 0], [12, 11]
        ];

        rocks.forEach(([x, y]) => {
            this.createRock(x, y);
        });
    }

    createTree(x, y) {

        const p = toIso(x, y);

        const tree = this.scene.add.container(
            p.x, p.y
        );

        const shadow = this.scene.add.ellipse(
            4, 2, 32, 14, 0x000000, 0.2
        );

        const trunk = this.scene.add.rectangle(
            0, -13, 7, 26, 0x62452e
        );

        const leaves1 = this.scene.add.circle(
            -9, -30, 15, 0x355b35
        );

        const leaves2 = this.scene.add.circle(
            9, -30, 15, 0x426d3d
        );

        const leaves3 = this.scene.add.circle(
            0, -43, 18, 0x547f45
        );

        tree.add([
            shadow,
            trunk,
            leaves1,
            leaves2,
            leaves3
        ]);

        tree.setDepth(p.y);
    }

    createRock(x, y) {

        const p = toIso(x, y);

        const rock = this.scene.add.graphics();

        rock.fillStyle(0x000000, 0.15);
        rock.fillEllipse(p.x, p.y + 2, 22, 10);

        rock.fillStyle(0x777b70);
        rock.fillEllipse(p.x, p.y - 3, 19, 13);

        rock.fillStyle(0xa3a79b);
        rock.fillEllipse(p.x - 3, p.y - 7, 12, 7);

        rock.setDepth(p.y);
    }
}
