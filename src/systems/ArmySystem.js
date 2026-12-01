
import { GAME_CONFIG } from "../config/GameConfig.js";
import Soldier from "../entities/Soldier.js";

export default class ArmySystem {

    constructor(scene) {

        this.scene = scene;

        this.visualLimits = {
            ...GAME_CONFIG.VISUAL_LIMITS
        };

        this.pendingUnits = {
            janissary: [],
            archer: [],
            cavalry: []
        };

        this.laneAvailableAt = new Map();

        this.sequence = 0;

        this.lastSpawnAt = -1000;

        this.spawnInterval = 180;

        this.minimumDisplayTime = 5000;

        this.types = [
            "janissary",
            "archer",
            "cavalry"
        ];

        this.nextTypeIndex = 0;
    }

    normalizeUsername(username) {

        const name = String(
            username || "Misafir"
        ).trim().replace(/^@+/, "");

        return "@" + (
            Array.from(name)
                .slice(0, 24)
                .join("") || "Misafir"
        );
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

    getPendingCount(type) {

        return (
            this.pendingUnits[type] ?? []
        ).reduce(

            (sum, entry) =>
                sum + entry.remaining,

            0
        );
    }

    getTotalPending() {

        return this.types.reduce(

            (sum, type) =>
                sum + this.getPendingCount(type),

            0
        );
    }

    enqueue(type, amount, username) {

        if (this.scene.finished) return;

        if (!Object.hasOwn(
            this.pendingUnits, type
        )) {
            return;
        }

        if (
            !Number.isSafeInteger(amount) ||
            amount < 1
        ) {
            return;
        }

        const queue = this.pendingUnits[type];

        const name =
            this.normalizeUsername(username);

        // Büyük toplu ödüllerde binlerce
        // ayrı görsel giriş oluşturma.
        const visualAmount = Math.min(
            amount,
            this.visualLimits[type]
        );

        const last = queue[queue.length - 1];

        if (last?.username === name) {

            last.remaining = Math.min(

                last.remaining + visualAmount,

                this.visualLimits[type]
            );

        } else {

            queue.push({

                username: name,

                remaining: visualAmount
            });
        }
    }

    consumePending(type) {

        const queue = this.pendingUnits[type];

        if (!queue.length) return;

        queue[0].remaining--;

        if (queue[0].remaining <= 0) {

            queue.shift();
        }
    }

    getFormationTiles(type) {

        const rows = {

            janissary: [
                1.5, 2.5, 3.5, 4.5, 5.5
            ],

            archer: [
                7, 8, 9
            ],

            cavalry: [
                6
            ]
        };

        const columns = [
            6, 7, 5, 8, 4, 9,
            3, 10, 2, 11, 1, 12
        ];

        const tiles = [];

        for (const x of rows[type]) {

            for (const y of columns) {

                const key = `${x},${y}`;

                if (
                    !this.scene.occupiedTiles.has(key)
                ) {

                    tiles.push({
                        x, y, key
                    });
                }
            }
        }

        return tiles;
    }

    isLaneAvailable(lane, time) {

        return time >= (
            this.laneAvailableAt.get(lane) ?? 0
        );
    }

    reserveLane(lane, time) {

        this.laneAvailableAt.set(
            lane,
            time + 1000
        );
    }

    getReplacementCandidate(type, time) {

        const candidates =
            this.scene.soldiers.filter(

                soldier =>

                    soldier.type === type &&

                    soldier.state === "attacking" &&

                    soldier.formationTile &&

                    time - soldier.spawnedAt >=
                    this.minimumDisplayTime &&

                    this.isLaneAvailable(
                        soldier.formationTile.y,
                        time
                    )
            );

        candidates.sort(

            (a, b) =>
                a.joinSequence - b.joinSequence
        );

        return candidates[0] ?? null;
    }

    createSoldier(type, tile, username, time) {

        const soldier = new Soldier(

            this.scene,

            13,

            tile.y,

            type,

            username
        );

        soldier.formationTile = {
            ...tile
        };

        soldier.joinSequence = ++this.sequence;

        soldier.spawnedAt = time;

        this.scene.occupiedTiles.add(
            tile.key
        );

        this.scene.soldiers.push(soldier);

        this.reserveLane(tile.y, time);

        soldier.startMovement(
            tile.x,
            tile.y
        );

        this.rebalance(type);

        return soldier;
    }

    replaceSoldier(oldSoldier, username, time) {

        const tile = {
            ...oldSoldier.formationTile
        };

        const type = oldSoldier.type;

        const index =
            this.scene.soldiers.indexOf(
                oldSoldier
            );

        if (index === -1) return false;

        // Önce eski modeli kaldır.
        this.scene.soldiers.splice(index, 1);

        this.scene.occupiedTiles.delete(
            tile.key
        );

        oldSoldier.destroy();

        // Ardından yeni modeli oluştur.
        this.createSoldier(
            type,
            tile,
            username,
            time
        );

        return true;
    }

    processType(type, time) {

        const entry =
            this.pendingUnits[type][0];

        if (!entry) return false;

        const visualCount =
            this.getVisualCount(type);

        const limit =
            this.visualLimits[type];

        if (
            visualCount < limit &&

            this.scene.soldiers.length <
            GAME_CONFIG.MAX_VISIBLE_SOLDIERS
        ) {

            const tile =
                this.getFormationTiles(type)

                    .find(tile =>
                        this.isLaneAvailable(
                            tile.y,
                            time
                        )
                    );

            if (!tile) return false;

            this.createSoldier(

                type,

                tile,

                entry.username,

                time
            );

            this.consumePending(type);

            return true;
        }

        const oldSoldier =
            this.getReplacementCandidate(
                type,
                time
            );

        if (!oldSoldier) return false;

        const replaced =
            this.replaceSoldier(

                oldSoldier,

                entry.username,

                time
            );

        if (replaced) {

            this.consumePending(type);
        }

        return replaced;
    }

    update(time) {

        if (this.scene.finished) return;

        if (
            time - this.lastSpawnAt <
            this.spawnInterval
        ) {
            return;
        }

        for (
            let i = 0;
            i < this.types.length;
            i++
        ) {

            const index =
                (this.nextTypeIndex + i) %
                this.types.length;

            const type = this.types[index];

            if (this.processType(type, time)) {

                this.lastSpawnAt = time;

                this.nextTypeIndex =
                    (index + 1) %
                    this.types.length;

                this.scene.updateUI();

                break;
            }
        }
    }

    rebalance(type) {

        const units =
            this.scene.soldiers.filter(

                soldier =>
                    soldier.type === type
            );

        if (!units.length) return;

        const total =
            this.scene.unitCounts[type];

        const base = Math.floor(
            total / units.length
        );

        const remainder =
            total % units.length;

        units.forEach((soldier, index) => {

            soldier.groupSize =
                base + (
                    index < remainder ? 1 : 0
                );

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
                    sum + (soldier.groupSize ?? 1),

                0
            );
    }

    clearPending() {

        for (const type of this.types) {

            this.pendingUnits[type] = [];
        }
    }
}
