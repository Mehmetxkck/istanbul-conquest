
export default class BroadcastMode {

    constructor(game) {

        this.game = game;

        this.enabled = new URLSearchParams(

            window.location.search

        ).get("live") === "1";

        this.timer = setInterval(

            () => this.update(),

            250
        );
    }

    update() {

        if (!this.enabled) return;

        const scene = this.game.scene.getScene(

            "BattleScene"
        );

        if (

            !scene ||

            !scene.sys.isActive() ||

            !scene.testUserText

        ) return;

        if (scene.broadcastPanel?.active) {

            return;
        }

        this.createPanel(scene);
    }

    createPanel(scene) {

        // Test butonlarını gizle.
        for (const object of scene.children.list) {

            if (

                object.depth === 2100 ||

                object.depth === 2101

            ) {

                object.setVisible(false);

                object.disableInteractive?.();
            }
        }

        scene.testUserText.setVisible(false);

        const panel = scene.add.container(0, 0);

        panel.setDepth(2200);

        scene.broadcastPanel = panel;

        const background = scene.add.rectangle(

            360, 1072,

            690, 242,

            0x1e3024
        );

        background.setStrokeStyle(

            2,

            0xa58a50
        );

        panel.add(background);

        const addText = (

            x, y, value, size, color

        ) => {

            const text = scene.add.text(

                x, y, value,

                {

                    fontFamily: "Arial",

                    fontSize: `${size}px`,

                    fontStyle: "bold",

                    color,

                    align: "center"
                }

            ).setOrigin(0.5);

            panel.add(text);
        };

        addText(

            360, 971,

            "ORDUYA SEN DE KATIL!",

            23,

            "#f4d27b"
        );

        addText(

            360, 1007,

            'Yoruma "KATIL" yaz → 1 Yeniçeri',

            19,

            "#ffffff"
        );

        addText(

            360, 1040,

            "10 Beğeni = 1 Okçu",

            18,

            "#f3b6bd"
        );

        addText(

            360, 1073,

            "🌹 Gül = 5 Yeniçeri",

            18,

            "#ffffff"
        );

        addText(

            360, 1106,

            "Parfüm = 5 Sipahi",

            18,

            "#ffffff"
        );

        addText(

            360, 1139,

            "Donut • Aslan • Universe = Top Atışı",

            17,

            "#ffffff"
        );

        addText(

            360, 1172,

            "♛ En büyük destekçi FATİH olur!",

            19,

            "#f4d27b"
        );

        const footer = scene.children.list.find(

            object =>

                typeof object.text === "string" &&

                object.text.includes("Test Modu")
        );

        footer?.setText(

            "İSTANBUL 1453 LIVE • v1.0"
        );
    }
}
