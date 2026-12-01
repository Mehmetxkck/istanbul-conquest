
import { toIso } from "../systems/Isometric.js";

export default class Soldier {
    constructor(scene, x, y, team, username) {
        this.scene = scene;
        this.team = team;
        this.username = username;

        this.gridX = x;
        this.gridY = y;

        this.health = 100;
        this.attack = 10;

        const position = toIso(x, y);

        const color = team === "ottoman"
            ? 0xb52e31
            : 0x6951a3;

        this.container = scene.add.container(
            position.x,
            position.y
        );

        const shadow = scene.add.ellipse(
            0, 0, 22, 10, 0x000000, 0.25
        );

        const body = scene.add.rectangle(
            0, -13, 14, 20, color
        );

        const head = scene.add.circle(
            0, -28, 7, 0xe0b58c
        );

        const helmet = scene.add.rectangle(
            0, -34, 15, 8,
            team === "ottoman"
                ? 0xf2eee3
                : 0x999999
        );

        const sword = scene.add.rectangle(
            11, -15, 3, 24, 0xcbd5e1
        );

        sword.setAngle(25);

        const name = scene.add.text(
            0, -49, username,
            {
                fontSize: "11px",
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 3
            }
        ).setOrigin(0.5);

        this.container.add([
            shadow,
            body,
            head,
            helmet,
            sword,
            name
        ]);

        this.container.setDepth(position.y);
    }

    destroy() {
        this.container.destroy();
    }
}
