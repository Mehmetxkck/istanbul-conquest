
import { GAME_CONFIG } from "../config/GameConfig.js";
import RoundSystem from "./RoundSystem.js";

export default class SiegeSystem {

    constructor(scene) {

        this.scene = scene;

        this.startedAt = scene.time.now;

        this.elapsedSeconds = 0;

        this.baseHealth =
            GAME_CONFIG.WALL_HEALTH;

        this.lastUpdate = -1;

        this.scalingEnabled = true;

        // Yeni tur yönetimi
        this.roundSystem =
            new RoundSystem(scene);

        scene.roundSystem =
            this.roundSystem;
    }

    updateDifficulty() {

        if (!this.scalingEnabled) return;

        if (this.scene.finished) return;

        const totalArmy =
            this.scene.armySystem.getTotalArmy();

        const extraArmy = Math.max(

            0,

            totalArmy - 100
        );

        const targetHealth =

            this.baseHealth +

            extraArmy * 500;

        const fortress =
            this.scene.fortress;

        if (
            targetHealth <= fortress.maxHealth
        ) {

            return;
        }

        const difference =

            targetHealth -

            fortress.maxHealth;

        fortress.maxHealth =
            targetHealth;

        fortress.health +=
            difference;

        this.scene.updateUI();
    }

    update(time) {

        if (this.scene.finished) return;

        this.elapsedSeconds = Math.max(

            0,

            Math.floor(

                (time - this.startedAt) / 1000
            )
        );

        if (
            this.elapsedSeconds ===
            this.lastUpdate
        ) {

            return;
        }

        this.lastUpdate =
            this.elapsedSeconds;

        this.updateTimer();
    }

    formatTime() {

        const hours = Math.floor(

            this.elapsedSeconds / 3600
        );

        const minutes = Math.floor(

            (this.elapsedSeconds % 3600) / 60
        );

        const seconds =

            this.elapsedSeconds % 60;

        return [

            hours,

            minutes,

            seconds

        ].map(value =>

            String(value).padStart(2, "0")

        ).join(":");
    }

    updateTimer() {

        if (!this.scene.siegeTimerText) {
            return;
        }

        const activeArmy =
            this.scene.armySystem.getActiveArmy();

        const round =
            this.roundSystem.stats.round;

        this.scene.siegeTimerText.setText(

            `Tur ${round}` +

            ` | ${this.formatTime()}` +

            ` | Aktif asker: ${
                activeArmy.toLocaleString("tr-TR")
            }`
        );
    }
}
