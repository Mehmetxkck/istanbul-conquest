
export default class LiveConnection {

    constructor(game, sound) {

        this.game = game;

        this.sound = sound;

        this.socket = null;

        this.queue = [];

        this.outbox = [];

        this.connected = false;

        this.seenEvents = new Set();

        this.lastHistoryEntry = null;

        this.connect();

        this.timer = setInterval(

            () => this.update(),

            100
        );
    }

    connect() {

        this.socket = new WebSocket(

            "ws://127.0.0.1:8000/ws"
        );

        this.socket.onopen = () => {

            this.connected = true;

            console.log("LIVE backend bağlandı.");

            this.flushOutbox();
        };

        this.socket.onmessage = event => {

            try {

                const data = JSON.parse(event.data);

                if (data.id != null) {

                    if (this.seenEvents.has(data.id)) {

                        return;
                    }

                    this.seenEvents.add(data.id);

                    if (this.seenEvents.size > 10000) {

                        const oldest =

                            this.seenEvents.values().next().value;

                        this.seenEvents.delete(oldest);
                    }
                }

                this.queue.push(data);

            } catch (error) {

                console.error(error);
            }
        };

        this.socket.onclose = () => {

            this.connected = false;

            setTimeout(

                () => this.connect(),

                3000
            );
        };

        this.socket.onerror = () => {

            this.socket.close();
        };
    }

    update() {

        const scene = this.game.scene.getScene(

            "BattleScene"
        );

        if (

            !scene ||

            !scene.sys.isActive() ||

            !scene.armySystem

        ) return;

        this.installSoundHooks(scene);

        this.checkConquest(scene);

        this.flushOutbox();

        if (scene.finished) return;

        this.processQueue(scene);
    }

    installSoundHooks(scene) {

        const sound = this.sound;

        if (!scene.combatSystem.soundInstalled) {

            scene.combatSystem.soundInstalled = true;

            const attack =

                scene.combatSystem.attack.bind(

                    scene.combatSystem
                );

            scene.combatSystem.attack = (...args) => {

                const soldier = args[0];

                if (soldier?.type === "archer") {

                    sound.arrow();

                } else {

                    sound.sword();
                }

                return attack(...args);
            };
        }

        if (!scene.sultan.soundInstalled) {

            scene.sultan.soundInstalled = true;

            const setLeader =

                scene.sultan.setLeader.bind(scene.sultan);

            scene.sultan.setLeader = username => {

                const previous = scene.sultan.username;

                setLeader(username);

                if (previous !== scene.sultan.username) {

                    sound.coronation();
                }
            };
        }

        // Her yeni top nesnesine ses bağlantısı.
        for (const cannon of scene.cannons ?? []) {

            if (cannon.soundInstalled) continue;

            cannon.soundInstalled = true;

            const recoil = cannon.recoil.bind(cannon);

            cannon.recoil = (...args) => {

                sound.cannon();

                return recoil(...args);
            };
        }
    }

    checkConquest(scene) {

        const history =

            scene.roundSystem?.stats?.history;

        if (!history?.length) return;

        const latest = history[history.length - 1];

        if (latest === this.lastHistoryEntry) return;

        this.lastHistoryEntry = latest;

        this.sound.victory();

        this.outbox.push({

            type: "conquest",

            result: latest
        });
    }

    flushOutbox() {

        if (

            !this.connected ||

            this.socket?.readyState !== WebSocket.OPEN

        ) return;

        while (this.outbox.length) {

            try {

                this.socket.send(

                    JSON.stringify(this.outbox[0])
                );

                this.outbox.shift();

            } catch (error) {

                console.error(error);

                break;
            }
        }
    }

    processQueue(scene) {

        let budget = 20;

        while (

            budget > 0 &&

            this.queue.length &&

            !scene.finished

        ) {

            const event = this.queue[0];

            try {

                switch (event.type) {

                    case "join":

                        scene.handleJoin(event.username);

                        this.queue.shift();

                        budget--;

                        break;

                    case "like":

                        scene.likeSystem.handleLikes(

                            event.username,

                            event.count
                        );

                        this.queue.shift();

                        budget--;

                        break;

                    case "gift":

                        scene.giftSystem.handleGift(

                            event.username,

                            event.gift_id
                        );

                        event.count--;

                        budget--;

                        if (event.count <= 0) {

                            this.queue.shift();
                        }

                        break;

                    default:

                        this.queue.shift();

                        budget--;
                }

            } catch (error) {

                console.error("Etkinlik hatası:", error);

                this.queue.shift();

                budget--;
            }
        }
    }
}
