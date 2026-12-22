import { CHATOU_ISLAND, SKATING_RINK, seineY } from "./geography"
import { poseOnRoute, type Point, type Pose } from "./motion"

export interface Resident {
    id: string
    texture: string
    name: string
    lines: string[]
    poseAt: (seconds: number) => Pose
    /** Glides instead of hopping */
    glides?: boolean
}

const skatingPose = (seconds: number, phase: number): Pose => {
    const angle = seconds / 3.2 + phase
    return {
        x: SKATING_RINK.x + Math.cos(angle) * (SKATING_RINK.radiusX - 16),
        y: SKATING_RINK.y + Math.sin(angle) * (SKATING_RINK.radiusY - 9),
        moving: true,
        facing: Math.sin(angle) > 0 ? -1 : 1,
    }
}

const duckPose = (seconds: number, phase: number): Pose => {
    const pose = poseOnRoute([{ x: 1090, y: 0 }, { x: 1150, y: 0 }], seconds, { speed: 7, pause: 6, phase })
    return { ...pose, y: seineY(pose.x) + 10 + phase * 1.6 + Math.sin(seconds / 2 + phase) * 1.5 }
}

const SQUIRRELS: { texture: string; stops: Point[] }[] = [
    { texture: "graySquirrel", stops: [{ x: 150, y: 356 }, { x: 178, y: 374 }, { x: 164, y: 398 }, { x: 262, y: 386 }, { x: 236, y: 352 }] },
    { texture: "blackSquirrel", stops: [{ x: 372, y: 446 }, { x: 412, y: 458 }, { x: 468, y: 466 }, { x: 446, y: 484 }, { x: 402, y: 502 }] },
    { texture: "graySquirrel", stops: [{ x: 300, y: 330 }, { x: 330, y: 344 }, { x: 384, y: 330 }, { x: 352, y: 306 }] },
    { texture: "graySquirrel", stops: [{ x: 540, y: 446 }, { x: 588, y: 458 }, { x: 620, y: 484 }, { x: 572, y: 480 }] },
]

export const RESIDENTS: Resident[] = [
    {
        id: "lamb",
        texture: "lamb",
        name: "L'agneau blanc",
        lines: ["Bêêê !", "Un câlin ?", "L'herbe est douce ici."],
        poseAt: (seconds) =>
            poseOnRoute(
                [{ x: 1290, y: 632 }, { x: 1345, y: 640 }, { x: 1400, y: 630 }, { x: 1330, y: 618 }],
                seconds,
                { speed: 11, pause: 7 }
            ),
    },
    {
        id: "brownBear",
        texture: "brownBear",
        name: "L'ourson brun",
        lines: ["Il reste du goûter ?", "Grrr… doucement.", "On est bien, à Chatou."],
        poseAt: (seconds) =>
            poseOnRoute([{ x: 1246, y: 606 }, { x: 1300, y: 612 }, { x: 1262, y: 620 }], seconds, { speed: 9, pause: 11, phase: 20 }),
    },
    {
        id: "creamBear",
        texture: "creamBear",
        name: "L'ourson crème",
        lines: ["Regarde, je patine !", "Même pas froid."],
        poseAt: (seconds) => skatingPose(seconds, 0),
        glides: true,
    },
    {
        id: "raccoon",
        texture: "raccoon",
        name: "Le raton laveur",
        lines: ["Je n'ai rien volé.", "C'est à toi, cette poutine ?"],
        poseAt: (seconds) =>
            poseOnRoute(
                [{ x: 176, y: 414 }, { x: 268, y: 420 }, { x: 392, y: 422 }, { x: 330, y: 428 }],
                seconds,
                { speed: 18, pause: 5 }
            ),
    },
    {
        id: "stag",
        texture: "stag",
        name: "Le cerf",
        lines: ["La forêt est à moi.", "Chut, je me promène.", "Tu as révisé ?"],
        poseAt: (seconds) =>
            poseOnRoute([{ x: 1036, y: 300 }, { x: 1098, y: 292 }, { x: 1060, y: 366 }], seconds, { speed: 13, pause: 8, phase: 5 }),
    },
    {
        id: "ox",
        texture: "ox",
        name: "Le bœuf de Laon",
        lines: ["Meuh !", "J'ai monté les pierres de la cathédrale.", "Va voir maman."],
        poseAt: (seconds) =>
            poseOnRoute([{ x: 1530, y: 384 }, { x: 1576, y: 376 }, { x: 1548, y: 392 }], seconds, { speed: 6, pause: 12 }),
    },
    {
        id: "lemon",
        texture: "lemon",
        name: "Le citron de Menton",
        lines: ["Zeste-moi un bisou !", "On va à la plage ?", "Pas trop pressé…"],
        poseAt: (seconds) =>
            poseOnRoute([{ x: 1446, y: 1104 }, { x: 1530, y: 1110 }, { x: 1606, y: 1104 }], seconds, { speed: 15, pause: 5 }),
    },
    ...SQUIRRELS.map(({ texture, stops }, index) => ({
        id: `squirrel${index}`,
        texture,
        name: "Un écureuil",
        lines: ["Une noisette ?", "Squik !", "J'ai oublié où je l'ai cachée…"],
        // Short dashes, then a long look around
        poseAt: (seconds: number) => poseOnRoute(stops, seconds, { speed: 52, pause: 2.6, phase: index * 7 }),
    })),
    ...[0, 9, 17].map((phase, index) => ({
        id: `duck${index}`,
        texture: "duck",
        name: "Un canard",
        lines: ["Coin !", "Coin coin."],
        poseAt: (seconds: number) => duckPose(seconds, phase),
        glides: true,
    })),
]

/** Which side of the island a boat takes: -1 north, 1 south. */
export function seineLane(x: number, side: -1 | 1): number {
    return seineY(x) + side * (10 + Math.exp(-(((x - CHATOU_ISLAND.x) / 215) ** 4)) * 69)
}
