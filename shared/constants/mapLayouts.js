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
                x: 940,
                y: 180,
                width: 300,
                height: 64,
                variant: "stone",
            },
            {
                id: "center",
                x: 765,
                y: 330,
                width: 70,
                height: 240,
                variant: "reinforced",
            },
            {
                id: "south-west",
                x: 360,
                y: 656,
                width: 300,
                height: 64,
                variant: "stone",
            },
            {
                id: "south-east",
                x: 940,
                y: 656,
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
                y: 606,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "east-rampart",
                x: 1136,
                y: 230,
                width: 64,
                height: 440,
                variant: "metal",
            },
            {
                id: "east-north",
                x: 916,
                y: 230,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "east-south",
                x: 916,
                y: 606,
                width: 220,
                height: 64,
                variant: "metal",
            },
            {
                id: "center-bunker",
                x: 720,
                y: 418,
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
                id: "north-long",
                x: 220,
                y: 180,
                width: 920,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "north-cap",
                x: 1140,
                y: 180,
                width: 60,
                height: 180,
                variant: "stone",
            },
            {
                id: "middle-long",
                x: 460,
                y: 420,
                width: 920,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "middle-cap",
                x: 400,
                y: 420,
                width: 60,
                height: 180,
                variant: "stone",
            },
            {
                id: "south-long",
                x: 220,
                y: 660,
                width: 920,
                height: 60,
                variant: "reinforced",
            },
            {
                id: "south-cap",
                x: 1140,
                y: 540,
                width: 60,
                height: 180,
                variant: "stone",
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
