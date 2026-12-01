
export default class Leaderboard {

    constructor() {
        this.players = new Map();
    }

    addCoins(username, coins) {

        const current = this.players.get(username) || 0;

        this.players.set(
            username,
            current + coins
        );
    }

    getTop(limit = 5) {

        return Array.from(this.players.entries())

            .map(([username, coins]) => ({
                username,
                coins
            }))

            .sort((a, b) => b.coins - a.coins)

            .slice(0, limit);
    }

    getLeader() {
        return this.getTop(1)[0] || null;
    }

    reset() {
        this.players.clear();
    }
}
