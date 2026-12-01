
import { toIso } from "../systems/Isometric.js";

export default class BattleFlag {

    constructor(scene, x, y) {

        this.scene = scene;

        const p = toIso(x, y);

        this.container = scene.add.container(
            p.x, p.y
        );

        const pole = scene.add.graphics();

        pole.lineStyle(4, 0x8c7046);

        pole.lineBetween(
            0, 0,
            0, -95
        );

        pole.fillStyle(0xd4b35f);
        pole.fillCircle(0, -98, 4);

        this.flag = scene.add.graphics();

        this.container.add([
            pole,
            this.flag
        ]);

        this.container.setScale(p.scale);
        this.container.setDepth(p.y);

        this.draw(0);
    }

    draw(time) {

        const g = this.flag;

        g.clear();

        const wave = Math.sin(time / 350) * 5;

        g.fillStyle(0xa5252c);

        g.fillPoints([
            { x: 0, y: -92 },
            { x: 18, y: -95 + wave },
            { x: 36, y: -91 - wave },
            { x: 54, y: -94 + wave },
            { x: 54, y: -57 + wave },
            { x: 36, y: -54 - wave },
            { x: 18, y: -58 + wave },
            { x: 0, y: -55 }
        ], true);

        // Hilal
        g.fillStyle(0xe6d4a6);

        g.fillCircle(
            23, -74 + wave / 2, 11
        );

        g.fillStyle(0xa5252c);

        g.fillCircle(
            28, -77 + wave / 2, 9
        );
    }

    update(time) {

        this.draw(time);
    }
}
