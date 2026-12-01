
export default class ArmySystem {

    constructor(scene) {

        this.scene = scene;

        this.laneAvailableAt = new Map();

        this.visualLimits = {
            janissary: 60,
            archer: 36,
            cavalry: 12
        };
    }

    getVisualCount(type) {

        return this.scene.soldiers.filter(
            soldier => soldier.type === type
        ).length;
    }

    getTotalArmy() {

        return Object.values(
            this.scene.unitCounts
        ).reduce((sum, count) => sum + count, 0);
    }

    getSpawnDelay(lane) {

        const now = this.scene.time.now;

        const availableAt =
            this.laneAvailableAt.get(lane) ?? now;

        const startAt = Math.max(
            now,
            availableAt
        );

        this.laneAvailableAt.set(
            lane,
            startAt + 1000
        );

        return startAt - now;
    }

    rebalance(type) {

        const units = this.scene.soldiers.filter(
            soldier => soldier.type === type
        );

        if (units.length === 0) return;

        const total = this.scene.unitCounts[type];

        const base = Math.floor(
            total / units.length
        );

        const remainder = total % units.length;

        units.forEach((soldier, index) => {

            soldier.groupSize =
                base + (index < remainder ? 1 : 0);

            soldier.updateGroupLabel();
        });
    }

    getAttackDamage(soldier) {

        return soldier.damage *
            (soldier.groupSize ?? 1);
    }

    getActiveArmy() {

        return this.scene.soldiers

            .filter(
                soldier =>
                    soldier.state === "attacking"
            )

            .reduce(
                (sum, soldier) =>
                    sum + soldier.groupSize,
                0
            );
    }
}
