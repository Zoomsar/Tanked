import { GAME_CONSTANTS } from "./gameConstants.js";

export const RANDOM_MAP_ID = "random";

export const MAP_LAYOUTS = Object.freeze([
    {
        id: "crossroads",
        name: "Crossroads",
        walls: [
            {
                id: "north-west",
                x: 360,
                y: 180,
                width: 300,
                height: 64,
                variant: "stone",
            },
            {
                id: "north-east",
                x: GAME_CONSTANTS.WORLD.WIDTH - 360 - 300,
                y: 180,
                width: 300,
                height: 64,
                variant: "stone",
            },
            {
                id: "center",
                x: (GAME_CONSTANTS.WORLD.WIDTH - 70) / 2,
                y: (GAME_CONSTANTS.WORLD.HEIGHT - 240) / 2,
                width: 70,
                height: 240,
                variant: "reinforced",
            },
            {
                id: "south-west",
                x: 360,
                y: GAME_CONSTANTS.WORLD.HEIGHT - 180 - 64,
                width: 300,
                height: 64,
                variant: "stone",
            },
            {
                id: "south-east",
                x: GAME_CONSTANTS.WORLD.WIDTH - 360 - 300,
                y: GAME_CONSTANTS.WORLD.HEIGHT - 180 - 64,
                width: 300,
                height: 64,
                variant: "stone",
            },
        ],
    },
    {
        id: "twin-forts",
        name: "Twin Forts",
        walls: [
            {
                id: "west-rampart",
                x: 400,
                y: 230,
                width: 64,
                height: 440,
                variant: "metal",
            },
            {
                id: "west-north",
                x: 464,
                y: 230,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "west-south",
                x: 464,
                y: GAME_CONSTANTS.WORLD.HEIGHT - 230 - 64,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "east-rampart",
                x: GAME_CONSTANTS.WORLD.WIDTH - 400 - 64,
                y: 230,
                width: 64,
                height: 440,
                variant: "metal",
            },
            {
                id: "east-north",
                x: GAME_CONSTANTS.WORLD.WIDTH - 400 - 64 - 220,
                y: 230,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "east-south",
                x: GAME_CONSTANTS.WORLD.WIDTH - 400 - 64 - 220,
                y: GAME_CONSTANTS.WORLD.HEIGHT - 230 - 64,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "center-bunker",
                x: (GAME_CONSTANTS.WORLD.WIDTH - 160) / 2,
                y: (GAME_CONSTANTS.WORLD.HEIGHT - 64) / 2,
                width: 160,
                height: 64,
                variant: "reinforced",
            },
        ],
    },
    {
        id: "switchback",
        name: "Switchback",
        walls: [
            {
                id: "north-short-1",
                x: 250,
                y: 200,
                width: 250,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "north-short-2",
                x: GAME_CONSTANTS.WORLD.WIDTH - 250 * 2,
                y: 200,
                width: 250,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "middle-long",
                x: 400,
                y: 420,
                width: GAME_CONSTANTS.WORLD.WIDTH - 400 * 2,
                height: 60,
                variant: "metal",
            },
            {
                id: "south-short-1",
                x: GAME_CONSTANTS.WORLD.WIDTH - 250 * 2,
                y: 640,
                width: 250,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "south-short-2",
                x: 250,
                y: 640,
                width: 250,
                height: 60,
                variant: "reinforced",
            },
        ],
    },
]);

export const DEFAULT_MAP_ID = MAP_LAYOUTS[0].id;

export function getMapLayout(mapId) {
    return (
        MAP_LAYOUTS.find((mapLayout) => mapLayout.id === mapId) ??
        MAP_LAYOUTS[0]
    );
}

export function getMapName(mapId) {
    if (mapId === RANDOM_MAP_ID) {
        return "Random";
    }

    return getMapLayout(mapId).name;
}

export function isMapSelection(mapId) {
    return (
        mapId === RANDOM_MAP_ID ||
        MAP_LAYOUTS.some((mapLayout) => mapLayout.id === mapId)
    );
}

export function resolveMapId(mapId, random = Math.random) {
    if (mapId !== RANDOM_MAP_ID) {
        return getMapLayout(mapId).id;
    }

    const randomIndex = Math.floor(random() * MAP_LAYOUTS.length);
    return MAP_LAYOUTS[randomIndex].id;
}
