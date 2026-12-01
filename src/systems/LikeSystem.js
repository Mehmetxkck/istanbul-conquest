
import { GAME_CONFIG } from "../config/GameConfig.js";

export default class LikeSystem {

    constructor(scene) {

        this.scene = scene;

        this.totalLikes = 0;
        this.remainingLikes = 0;
        this.generatedArchers = 0;
    }

    handleLikes(username, count = 1) {

        if (this.scene.finished) {
            return 0;
        }

        if (!Number.isSafeInteger(count) || count < 1) {
            return 0;
        }

        this.totalLikes += count;
        this.remainingLikes += count;

        const archers = Math.floor(
            this.remainingLikes /
            GAME_CONFIG.LIKES_PER_ARCHER
        );

        this.remainingLikes %=
            GAME_CONFIG.LIKES_PER_ARCHER;

        if (archers > 0) {

            this.generatedArchers += archers;

            this.scene.spawnUnits(
                "archer",
                archers,
                username
            );

            this.scene.showNotification(
                `Beğenilerden ${archers} yeni okçu geldi!`
            );
        }

        this.scene.updateUI();

        return archers;
    }

    getProgress() {

        return this.remainingLikes /
            GAME_CONFIG.LIKES_PER_ARCHER;
    }

    reset() {

        this.totalLikes = 0;
        this.remainingLikes = 0;
        this.generatedArchers = 0;
    }
}
