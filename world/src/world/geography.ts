import type { Coordinates } from "./daylight"
import type { Point } from "./motion"

export const WORLD_WIDTH = 1760
export const WORLD_HEIGHT = 1240

export interface Place {
    id: string
    name: string
    timeZone: string
    /** Real position on Earth, for the sun */
    coordinates: Coordinates
    /** Where the camera goes when the place is picked */
    center: Point
}

export const MONTREAL: Place = { id: "montreal", name: "Montréal", timeZone: "America/Toronto", coordinates: { latitude: 45.5, longitude: -73.57 }, center: { x: 330, y: 306 } }
export const CHATOU: Place = { id: "chatou", name: "Chatou", timeZone: "Europe/Paris", coordinates: { latitude: 48.89, longitude: 2.16 }, center: { x: 1330, y: 560 } }

export const PLACES: Place[] = [
    MONTREAL,
    CHATOU,
    { id: "compiegne", name: "Compiègne", timeZone: "Europe/Paris", coordinates: { latitude: 49.42, longitude: 2.83 }, center: { x: 1140, y: 262 } },
    { id: "laon", name: "Laon", timeZone: "Europe/Paris", coordinates: { latitude: 49.56, longitude: 3.62 }, center: { x: 1450, y: 250 } },
    { id: "menton", name: "Menton", timeZone: "Europe/Paris", coordinates: { latitude: 43.77, longitude: 7.5 }, center: { x: 1400, y: 1070 } },
]

/** Average position of the shores; their real outline is irregular. */
export const WEST_COAST = 690
export const EAST_COAST = 910
export const SOUTH_COAST = 1132

export const RAILWAY_X = 1616
/** Beyond this line the train is in its tunnel under the Alps */
export const TUNNEL_Y = 1000

export const seineY = (x: number) => 590 + Math.sin((x - 900) / 150) * 16
export const saintLaurentY = (x: number) => 690 + Math.sin(x / 130) * 14
/** The Oise comes down from Compiègne and joins the Seine. */
export const oiseX = (y: number) => 1236 - y * 0.22 + Math.sin(y / 52) * 9

export const CHATOU_ISLAND = { x: 1335, y: 592, radiusX: 172, radiusY: 60 }
export const SAINTE_HELENE_ISLAND = { x: 235, y: 698, radiusX: 74, radiusY: 26 }
export const SKATING_RINK = { x: 500, y: 520, radiusX: 58, radiusY: 26 }
export const LIGHTHOUSE_ISLET = { x: 806, y: 330, radiusX: 34, radiusY: 20 }
export const ISLETS = [
    LIGHTHOUSE_ISLET,
    { x: 772, y: 92, radiusX: 17, radiusY: 10 },
    { x: 846, y: 178, radiusX: 11, radiusY: 7 },
    { x: 826, y: 905, radiusX: 30, radiusY: 17 },
    { x: 806, y: 992, radiusX: 13, radiusY: 8 },
    { x: 1020, y: 1200, radiusX: 26, radiusY: 13 },
]
