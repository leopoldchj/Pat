import {
    CHATOU_ISLAND,
    EAST_COAST,
    LIGHTHOUSE_ISLET,
    RAILWAY_X,
    SAINTE_HELENE_ISLAND,
    SKATING_RINK,
    WEST_COAST,
    WORLD_HEIGHT,
    WORLD_WIDTH,
} from "./geography"
import type { Point } from "./motion"
import { seededRandom } from "./art/painter"
import { distanceToNearestPath, landDistance } from "./art/terrain"

export interface Prop {
    texture: string
    x: number
    /** Ground line of the prop: also decides who stands in front of whom */
    y: number
}

export const LANDMARKS: Prop[] = [
    { texture: "mountRoyal", x: 190, y: 330 },
    { texture: "royalCross", x: 187, y: 224 },
    { texture: "triplex0", x: 60, y: 412 },
    { texture: "triplex1", x: 114, y: 412 },
    { texture: "sainteCatherine", x: 452, y: 412 },
    { texture: "uqam", x: 562, y: 412 },
    { texture: "cafePhin", x: 434, y: 270 },
    { texture: "triplex2", x: 490, y: 270 },
    { texture: "triplex3", x: 544, y: 270 },
    { texture: "triplex1", x: 598, y: 270 },
    { texture: "jeanTalonMarket", x: 210, y: 112 },
    { texture: "ets", x: 42, y: 546 },
    { texture: "griffintownLofts", x: 112, y: 546 },
    { texture: "cafeLali", x: 167, y: 546 },
    { texture: "climbingGym", x: 222, y: 546 },
    { texture: "cafeBrut", x: 284, y: 546 },
    { texture: "lampSnow", x: 138, y: 580 },
    { texture: "lampSnow", x: 252, y: 580 },
    { texture: "lampSnow", x: 418, y: 298 },
    { texture: "lampSnow", x: 296, y: 142 },
    { texture: "biosphere", x: SAINTE_HELENE_ISLAND.x, y: SAINTE_HELENE_ISLAND.y + 10 },
    { texture: "snowman", x: 396, y: 486 },
    { texture: "lampSnow", x: 250, y: 442 },
    { texture: "lampSnow", x: 446, y: 442 },
    { texture: "lampSnow", x: 600, y: 442 },
    { texture: "lampSnow", x: 424, y: 512 },
    { texture: "fournaise", x: 1362, y: 598 },
    { texture: "table", x: 1430, y: 622 },
    { texture: "table", x: 1464, y: 612 },
    { texture: "blanket", x: 1250, y: 588 },
    { texture: "lamp", x: 1292, y: 604 },
    { texture: "lamp", x: 1446, y: 588 },
    { texture: "lamp", x: 1316, y: 772 },
    { texture: "lamp", x: 1108, y: 402 },
    { texture: "lamp", x: 1290, y: 394 },
    { texture: "castle", x: 1066, y: 262 },
    { texture: "townHall", x: 990, y: 388 },
    { texture: "school", x: 1258, y: 300 },
    { texture: "laonHill", x: 1450, y: 352 },
    { texture: "mumsHouse", x: 1378, y: 392 },
    { texture: "alps", x: 1560, y: 1040 },
    { texture: "oldTown", x: 1270, y: 1084 },
    { texture: "giantLemon", x: 1458, y: 1084 },
    ...[1506, 1574, 1644, 1706].map((x) => ({ texture: "palm", x, y: 1086 })),
    ...[1492, 1524, 1556, 1592, 1624, 1660, 1694].map((x, index) => ({ texture: `lemonTree${index % 2}`, x, y: index % 2 ? 1048 : 1062 })),
    { texture: "parasolRed", x: 1492, y: 1124 },
    { texture: "parasolBlue", x: 1566, y: 1126 },
    { texture: "parasolYellow", x: 1636, y: 1122 },
    { texture: "lighthouse", x: LIGHTHOUSE_ISLET.x, y: LIGHTHOUSE_ISLET.y + 4 },
    { texture: "willow", x: 1196, y: 594 },
    { texture: "willow", x: 1488, y: 588 },
]

export const EASEL: Prop = { texture: "easel", x: 1212, y: 638 }

/** What each place offers to open the messages, the pictures and the wish list. */
export const ITEMS: (Prop & { opens: "chat" | "albums" | "wishes" })[] = [
    { opens: "chat", texture: "mailboxQuiet", x: 1268, y: 648 },
    { opens: "albums", texture: "camera", x: 1392, y: 648 },
    { opens: "chat", texture: "snowyMailbox", x: 302, y: 404 },
    { opens: "albums", texture: "photoBooth", x: 356, y: 406 },
    { opens: "chat", texture: "carrierPigeon", x: 1118, y: 340 },
    { opens: "albums", texture: "noticeBoard", x: 1222, y: 360 },
    { opens: "chat", texture: "familyLetterbox", x: 1420, y: 394 },
    { opens: "albums", texture: "memoryTrunk", x: 1486, y: 390 },
    { opens: "chat", texture: "bottle", x: 1428, y: 1126 },
    { opens: "albums", texture: "postcardRack", x: 1396, y: 1088 },
    { opens: "wishes", texture: "wishBoard", x: 1340, y: 650 },
    { opens: "wishes", texture: "wishBoard", x: 263, y: 404 },
    { opens: "wishes", texture: "wishBoard", x: 1040, y: 350 },
    { opens: "wishes", texture: "wishBoard", x: 1526, y: 392 },
    { opens: "wishes", texture: "wishBoard", x: 1336, y: 1122 },
]

/** Buildings that answer when tapped. */
export const LANDMARK_LINES: Record<string, string> = {
    fournaise: "Maison Fournaise",
    ets: "L'ÉTS",
    griffintownLofts: "Griffintown",
    cafeLali: "Café Lali",
    climbingGym: "On grimpe ?",
    cafeBrut: "Café Brut",
    cafePhin: "Café Phin",
    jeanTalonMarket: "Marché Jean-Talon",
    uqam: "L'UQAM",
    sainteCatherine: "Rue Sainte-Catherine",
    school: "Notre école !",
    mumsHouse: "Chez maman",
    castle: "Le château de Compiègne",
    townHall: "Ding, dong !",
    biosphere: "La Biosphère",
    giantLemon: "Fête du Citron !",
    lighthouse: "Terre en vue !",
    snowman: "Brrr !",
}

export const CHRISTMAS_TREES: Point[] = [{ x: 214, y: 410 }, { x: 1210, y: 644 }, { x: 1322, y: 396 }]

export const GARLANDS: { x: number; y: number; width: number }[] = [
    { x: 1362, y: 526, width: 90 },
    ...LANDMARKS.filter(({ texture }) => texture.startsWith("triplex")).map(({ x, y }) => ({ x, y: y - 68, width: 42 })),
    { x: 210, y: 78, width: 110 },
    { x: 167, y: 500, width: 38 },
    { x: 434, y: 218, width: 42 },
    { x: 1378, y: 364, width: 42 },
    { x: 1258, y: 258, width: 80 },
    { x: 1066, y: 220, width: 142 },
    { x: 1270, y: 1062, width: 176 },
]

const SHOP_WINDOWS: { x: number; y: number; color?: number }[] = [
    // Rue Sainte-Catherine and its neon signs
    { x: 415, y: 398, color: 0xff8fc0 },
    { x: 446, y: 398, color: 0xffd94a },
    { x: 477, y: 398, color: 0x7fe0d8 },
    { x: 562, y: 356, color: 0x8fb8ff },
    { x: 528, y: 402 },
    { x: 592, y: 402 },
    { x: 428, y: 254 },
    { x: 160, y: 534 },
    { x: 272, y: 530 },
    { x: 214, y: 526 },
    { x: 94, y: 498 },
    { x: 126, y: 512 },
    { x: 58, y: 508, color: 0xbfe0ff },
    { x: 58, y: 530, color: 0xbfe0ff },
    { x: 170, y: 84 },
    { x: 210, y: 84 },
    { x: 250, y: 84 },
]

/** Lights that come on at dusk. */
export const LIGHTS: { x: number; y: number; size: number; color: number }[] = [
    ...LANDMARKS.filter(({ texture }) => texture.startsWith("lamp")).map(({ x, y }) => ({ x, y: y - 32, size: 58, color: 0xffd98a })),
    ...LANDMARKS.filter(({ texture }) => texture.startsWith("triplex")).flatMap(({ x, y }) => [
        { x: x - 12, y: y - 60, size: 22, color: 0xffc86a },
        { x, y: y - 41, size: 22, color: 0xffc86a },
        { x: x - 12, y: y - 21, size: 22, color: 0xffc86a },
    ]),
    ...SHOP_WINDOWS.map(({ x, y, color }) => ({ x, y, size: 30, color: color ?? 0xffc86a })),
    ...[-31, -15, 0, 15, 31].map((offset) => ({ x: 1362 + offset, y: 556, size: 24, color: 0xffc86a })),
    ...[-34, -20, 18, 32].map((offset) => ({ x: 1362 + offset, y: 583, size: 22, color: 0xffc86a })),
    ...[-10, 10].map((offset) => ({ x: 1378 + offset, y: 372, size: 24, color: 0xffc86a })),
    ...[-34, -20, -6, 20, 34].map((offset) => ({ x: 1258 + offset, y: 268, size: 20, color: 0xffe6a0 })),
    ...[-58, -40, -22, 22, 40, 58].map((offset) => ({ x: 1066 + offset, y: 246, size: 22, color: 0xffc86a })),
    ...[-78, -52, -26, 0, 26, 52, 78].map((offset) => ({ x: 1270 + offset, y: 1074, size: 26, color: 0xffb45a })),
    { x: 990, y: 318, size: 40, color: 0xffd98a },
    { x: 1450, y: 194, size: 60, color: 0xffd98a },
    { x: 1450, y: 222, size: 50, color: 0xffc86a },
    { x: LIGHTHOUSE_ISLET.x, y: LIGHTHOUSE_ISLET.y - 48, size: 120, color: 0xfff1b8 },
    { x: 187, y: 194, size: 74, color: 0xfff1b8 },
    { x: SAINTE_HELENE_ISLAND.x, y: SAINTE_HELENE_ISLAND.y - 25, size: 96, color: 0x9ad8ff },
]

const CLEARINGS: { x: number; y: number; radius: number }[] = [
    ...[...LANDMARKS, ...ITEMS, EASEL].map(({ x, y }) => ({ x, y: y - 8, radius: 34 })),
    ...CHRISTMAS_TREES.map(({ x, y }) => ({ x, y, radius: 34 })),
    { x: 210, y: 84, radius: 84 },
    { x: 562, y: 372, radius: 62 },
    { x: 452, y: 384, radius: 58 },
    { x: 1066, y: 232, radius: 88 },
    { x: 1066, y: 330, radius: 52 },
    { x: 1258, y: 290, radius: 56 },
    { x: 1450, y: 250, radius: 150 },
    { x: 1270, y: 1010, radius: 122 },
    { x: 1560, y: 960, radius: 140 },
    { x: 190, y: 270, radius: 150 },
    { x: CHATOU_ISLAND.x, y: CHATOU_ISLAND.y, radius: 185 },
    { x: SKATING_RINK.x, y: SKATING_RINK.y, radius: 72 },
    { x: 1300, y: 700, radius: 34 },
    // The railway
    ...Array.from({ length: 28 }, (_, index) => ({ x: RAILWAY_X, y: index * 36, radius: 34 })),
]

/** Trees and bushes, scattered the same way for everyone. */
export function scatterPlants(): Prop[] {
    const random = seededRandom(2024)
    const plants: Prop[] = []
    const isFree = ({ x, y }: Point, spacing: number) =>
        landDistance(x, y) > 12 &&
        distanceToNearestPath(x, y) > 18 &&
        // Foliage rises above the trunk: it must not cover a path either
        distanceToNearestPath(x, y - 22) > 16 &&
        CLEARINGS.every((clearing) => Math.hypot(x - clearing.x, (y - clearing.y) * 1.3) > clearing.radius) &&
        plants.every((plant) => Math.hypot(x - plant.x, (y - plant.y) * 1.5) > spacing)

    for (let attempt = 0; attempt < 3600; attempt++) {
        const point = { x: Math.round(random() * WORLD_WIDTH), y: Math.round(44 + random() * (WORLD_HEIGHT - 50)) }
        if (point.x > WEST_COAST && point.x < EAST_COAST) continue
        const isSnow = point.x <= WEST_COAST
        const isMenton = !isSnow && point.y > 850
        // Nothing grows on the beach
        if (isMenton && point.y > 1084) continue
        const isForest = !isSnow && point.x < 1180 && point.y < 390
        // Groves rather than an even sprinkling
        const density = Math.sin(point.x / 61 + 1.7) + Math.cos(point.y / 47 + point.x / 130)
        if (density < random() * 1.6 - (isForest ? 2 : 0.5) || !isFree(point, 25)) continue
        const pick = random()
        const texture = isSnow
            ? pick < 0.72 ? "pine" : pick < 0.86 ? "smallPine" : "bareTree"
            : isMenton
            ? pick < 0.45 ? "lemonTree0" : pick < 0.7 ? "lemonTree1" : pick < 0.9 ? "poplar" : "bushYellow"
            : pick < 0.5 ? "tree0" : pick < 0.68 ? "tree1" : pick < 0.78 ? "blossom" : pick < 0.88 ? "poplar" : pick < 0.94 ? "bushPink" : "bushYellow"
        plants.push({ texture, ...point })
    }
    return plants
}
