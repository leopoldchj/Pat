import { CHATOU, MONTREAL, PLACES, type Place } from "./geography"
import { poseOnRoute, type Point, type Pose } from "./motion"

/** Seconds spent in a town before leaving for the next one */
const VISIT = 600
/** Seconds taken to fade away, then to appear in the next town */
const DEPARTURE = 2

const WALKS: Record<string, Point[]> = {
    chatou: [{ x: 1240, y: 612 }, { x: 1300, y: 618 }, { x: 1300, y: 780 }, { x: 1300, y: 618 }, { x: 1396, y: 612 }, { x: 1300, y: 618 }],
    montreal: [
        // Skating, Griffintown, rue Sainte-Catherine, the Plateau, then the market and back
        { x: 336, y: 518 }, { x: 424, y: 524 }, { x: 336, y: 518 }, { x: 328, y: 565 }, { x: 284, y: 564 }, { x: 222, y: 563 }, { x: 167, y: 562 }, { x: 42, y: 564 },
        { x: 328, y: 565 }, { x: 336, y: 518 }, { x: 331, y: 429 }, { x: 452, y: 429 }, { x: 562, y: 432 }, { x: 396, y: 428 }, { x: 392, y: 286 }, { x: 434, y: 287 },
        { x: 598, y: 285 }, { x: 392, y: 286 }, { x: 400, y: 130 }, { x: 210, y: 131 }, { x: 400, y: 130 }, { x: 392, y: 286 }, { x: 396, y: 428 }, { x: 331, y: 429 },
    ],
    compiegne: [{ x: 1080, y: 414 }, { x: 1081, y: 290 }, { x: 1080, y: 414 }, { x: 1256, y: 408 }, { x: 1258, y: 322 }, { x: 1256, y: 408 }],
    laon: [{ x: 1300, y: 405 }, { x: 1450, y: 411 }, { x: 1450, y: 364 }, { x: 1450, y: 411 }, { x: 1560, y: 412 }, { x: 1450, y: 411 }],
    menton: [{ x: 1200, y: 1096 }, { x: 1414, y: 1096 }, { x: 1470, y: 1114 }, { x: 1600, y: 1112 }, { x: 1414, y: 1096 }, { x: 1408, y: 1000 }, { x: 1414, y: 1096 }],
}

const TOUR: Place[] = [CHATOU, MONTREAL, ...PLACES.filter((place) => place !== CHATOU && place !== MONTREAL)]

export interface Stroll extends Pose {
    place: Place
    /** 0 while travelling from one town to the next, 1 otherwise */
    visibility: number
}

/** Where the two of us are walking at that moment, the same for both screens. */
export function strollAt(seconds: number): Stroll {
    const place = TOUR[Math.floor(seconds / VISIT) % TOUR.length]
    const elapsed = seconds % VISIT
    return {
        ...poseOnRoute(WALKS[place.id], elapsed, { speed: 17, pause: 4 }),
        place,
        visibility: Math.min(1, elapsed / DEPARTURE, (VISIT - elapsed) / DEPARTURE),
    }
}

/** They sleep in the middle of the night, on their blanket in Chatou. */
export const isBedtime = (parisHour: number) => parisHour >= 23 || parisHour < 6
