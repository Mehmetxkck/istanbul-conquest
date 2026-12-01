
import { GIFTS } from "../config/GiftConfig.js";

export default class GiftSystem {

    constructor(scene) {
        this.scene = scene;
    }

    handleGift(username, giftId, quantity = 1) {

        const gift = GIFTS[giftId];

        if (!gift) {
            console.warn("Bilinmeyen hediye:", giftId);
            return false;
        }

        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            return false;
        }

        if (this.scene.finished) {
            return false;
        }

        const totalCoins = gift.coins * quantity;

        this.scene.leaderboard.addCoins(
            username,
            totalCoins
        );

        if (gift.action === "spawn") {

            this.scene.spawnUnits(
                gift.unit,
                gift.amount * quantity,
                username
            );

        } else if (gift.action === "cannon") {

            this.scene.fireCannon(
                gift.damage * quantity
            );
        }

        this.scene.showNotification(
            `${username}: ${quantity} x ${gift.name}`
        );

        this.scene.updateLeaderboard();

        return true;
    }
}
