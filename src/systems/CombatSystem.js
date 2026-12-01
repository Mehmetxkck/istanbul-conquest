
import Phaser from "phaser";
import { toIso } from "./Isometric.js";

export default class CombatSystem {

    constructor(scene) {

        this.scene = scene;

        this.attackIntervals = {
            janissary: 2000,
            archer: 2500,
            cavalry: 3000
        };
    }

    update(time, delta) {

        if (this.scene.finished) return;

        for (const soldier of this.scene.soldiers) {

            soldier.updateMovement(delta);

            if (soldier.state !== "attacking") {
                continue;
            }

            if (time < soldier.nextAttack) {
                continue;
            }

            soldier.nextAttack =
                time + this.attackIntervals[soldier.type];

            this.attack(soldier);

            if (this.scene.finished) break;
        }
    }

    attack(soldier) {

        soldier.playAttackAnimation();

        const damage =
            this.scene.armySystem
                .getAttackDamage(soldier);

        if (soldier.type === "archer") {

            this.fireArrow(soldier, damage);

            return;
        }

        const target = toIso(
            0,
            soldier.gridY
        );

        this.scene.effectsSystem.swordSlash(

            soldier.container.x + 8,

            soldier.container.y - 20
        );

        this.scene.effectsSystem.wallImpact(

            target.x,

            target.y - 15,

            soldier.type === "cavalry" ? 1.5 : 1
        );

        this.damageWall(damage);
    }

    fireArrow(soldier, damage) {

        const startX = soldier.container.x;

        const startY = soldier.container.y - 30;

        const target = toIso(
            0,
            soldier.gridY
        );

        const endX = target.x;

        const endY = target.y - 35;

        const arrow = this.scene.add.graphics();

        arrow.lineStyle(2, 0xd8bb80);

        arrow.lineBetween(
            -9, 0,
            9, 0
        );

        arrow.fillStyle(0xd5d9db);

        arrow.fillTriangle(
            9, -3,
            15, 0,
            9, 3
        );

        arrow.setPosition(startX, startY);

        arrow.setDepth(1400);

        const progress = { value: 0 };

        this.scene.tweens.add({

            targets: progress,

            value: 1,

            duration: 650,

            onUpdate: () => {

                const t = progress.value;

                const x = Phaser.Math.Linear(
                    startX, endX, t
                );

                const y = Phaser.Math.Linear(
                    startY, endY, t
                ) - Math.sin(t * Math.PI) * 75;

                arrow.setRotation(

                    Phaser.Math.Angle.Between(
                        arrow.x,
                        arrow.y,
                        x,
                        y
                    )
                );

                arrow.setPosition(x, y);
            },

            onComplete: () => {

                arrow.destroy();

                if (this.scene.finished) return;

                this.scene.effectsSystem.wallImpact(

                    endX,
                    endY,
                    0.5
                );

                this.damageWall(damage);
            }
        });
    }

    damageWall(amount) {

        if (this.scene.finished) return;

        this.scene.fortress.takeDamage(amount);

        this.scene.updateUI();

        if (this.scene.fortress.health <= 0) {

            this.scene.finishSiege();
        }
    }
}
