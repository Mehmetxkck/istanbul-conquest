
export const GAME_CONFIG = {
    WIDTH: 720,
    HEIGHT: 1280,

    MAP_SIZE: 14,

    TILE_WIDTH: 48,
    TILE_HEIGHT: 24,

    ORIGIN_X: 360,
    ORIGIN_Y: 330,

    WALL_X: 10,
    WALL_HEALTH: 50000,

    MAX_VISIBLE_SOLDIERS: 120
};

export const UNIT_TYPES = {
    janissary: {
        name: "Yeniçeri",
        health: 100,
        damage: 10,
        speed: 35,
        color: 0xa92d32
    },

    archer: {
        name: "Okçu",
        health: 80,
        damage: 15,
        speed: 30,
        color: 0x98713d
    },

    cavalry: {
        name: "Sipahi",
        health: 250,
        damage: 35,
        speed: 65,
        color: 0x245b49
    }
};
