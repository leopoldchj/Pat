import {
    CHATOU_ISLAND,
    EAST_COAST,
    ISLETS,
    SAINTE_HELENE_ISLAND,
    SKATING_RINK,
    SOUTH_COAST,
    WEST_COAST,
    WORLD_HEIGHT,
    WORLD_WIDTH,
    oiseX,
    saintLaurentY,
    seineY,
} from "../geography"
import type { Point } from "../motion"
import { seededRandom } from "./painter"

type Rgb = [number, number, number]

const hex = (color: string): Rgb => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16)) as Rgb

const GRASS = ["#8cc665", "#82bd5e", "#97cf70"].map(hex)
const SNOW = ["#eff5fc", "#e6eef8", "#f8fbff"].map(hex)
const WATER = ["#8fd3e8", "#6cbbdd", "#58a8d2", "#4c99c7"].map(hex)
const WARM_WATER = ["#a5ecdf", "#6fd6d2", "#4bbccb", "#3aa3c2"].map(hex)
const SAND = ["#f4dfae", "#eed39b", "#faebc6"].map(hex)
const FOAM = hex("#e8f8fc")
const GRASS_BANK = [hex("#c99e6b"), hex("#a67c52")]
const SNOW_BANK = [hex("#c5d5e8"), hex("#9fb4cd")]
const DIRT = [hex("#e6cd9d"), hex("#dcc08d"), hex("#c7a672")]
const PLOUGHED = [hex("#c9d2df"), hex("#bfc9d8"), hex("#a9b6c9")]
const ICE = [hex("#cfeaf7"), hex("#bfe0f1"), hex("#ffffff")]

const CHATOU_PATHS: Point[][] = [
    [{ x: 1414, y: 1094 }, { x: 1406, y: 985 }, { x: 1345, y: 880 }, { x: 1300, y: 795 }, { x: 1300, y: 640 }, { x: 1300, y: 612 }],
    [{ x: 1170, y: 1092 }, { x: 1300, y: 1098 }, { x: 1414, y: 1092 }, { x: 1580, y: 1096 }, { x: 1720, y: 1088 }],
    [{ x: 1078, y: 412 }, { x: 1080, y: 262 }],
    [{ x: 1256, y: 408 }, { x: 1258, y: 300 }],
    [{ x: 1450, y: 408 }, { x: 1450, y: 350 }],
    [{ x: 1200, y: 602 }, { x: 1260, y: 612 }, { x: 1350, y: 614 }, { x: 1420, y: 606 }, { x: 1474, y: 592 }],
    [{ x: 960, y: 800 }, { x: 1100, y: 776 }, { x: 1300, y: 790 }, { x: 1500, y: 770 }, { x: 1760, y: 790 }],
    [{ x: 960, y: 400 }, { x: 1120, y: 418 }, { x: 1320, y: 400 }, { x: 1520, y: 414 }, { x: 1760, y: 396 }],
]
const MONTREAL_PATHS: Point[][] = [
    [{ x: 0, y: 424 }, { x: 200, y: 428 }, { x: 420, y: 424 }, { x: 640, y: 432 }],
    [{ x: 330, y: 426 }, { x: 336, y: 520 }, { x: 320, y: 598 }],
    [{ x: 336, y: 520 }, { x: 430, y: 522 }],
    // Griffintown
    [{ x: 0, y: 562 }, { x: 160, y: 558 }, { x: 328, y: 562 }],
    // Up to the Plateau, then to the market
    [{ x: 396, y: 424 }, { x: 392, y: 282 }, { x: 400, y: 126 }],
    [{ x: 392, y: 282 }, { x: 500, y: 286 }, { x: 622, y: 280 }],
    [{ x: 60, y: 122 }, { x: 220, y: 128 }, { x: 400, y: 126 }],
    [{ x: 0, y: 870 }, { x: 260, y: 860 }, { x: 640, y: 880 }],
]

function smoothNoise(seed: number): (x: number, y: number) => number {
    const random = seededRandom(seed)
    const size = 64
    const lattice = Float32Array.from({ length: size * size }, random)
    const at = (x: number, y: number) => lattice[(y & (size - 1)) * size + (x & (size - 1))]
    return (x, y) => {
        const column = Math.floor(x)
        const row = Math.floor(y)
        const u = (x - column) ** 2 * (3 - 2 * (x - column))
        const v = (y - row) ** 2 * (3 - 2 * (y - row))
        const top = at(column, row) * (1 - u) + at(column + 1, row) * u
        const bottom = at(column, row + 1) * (1 - u) + at(column + 1, row + 1) * u
        return top * (1 - v) + bottom * v
    }
}

const shoreNoise = smoothNoise(7)
const coastNoise = smoothNoise(41)

interface Ellipse extends Point {
    radiusX: number
    radiusY: number
}

// Math.sqrt rather than Math.hypot in this file: it runs for each of the 2 million pixels
function insideEllipse(x: number, y: number, ellipse: Ellipse): number {
    const across = (x - ellipse.x) / ellipse.radiusX
    const down = (y - ellipse.y) / ellipse.radiusY
    return (1 - Math.sqrt(across * across + down * down)) * ellipse.radiusY
}

/** Beyond this distance the sea looks the same everywhere. */
const OPEN_SEA = -90

function insideClosestIslet(x: number, y: number): number {
    let closest = OPEN_SEA
    for (const islet of ISLETS) {
        if (Math.abs(y - islet.y) < islet.radiusY - OPEN_SEA) closest = Math.max(closest, insideEllipse(x, y, islet))
    }
    return closest
}

/** Capes and coves of three sizes added up, from about -1 to 1. */
function ruggedness(along: number, coast: number): number {
    const octave = (length: number) => coastNoise(along / length + coast * 17.3, coast * 5.1) - 0.5
    return octave(118) * 1.25 + octave(47) * 0.7 + octave(17) * 0.32
}

/** Distance to the southern sea, the one Menton faces. */
function southDistance(x: number, y: number): number {
    return SOUTH_COAST + ruggedness(x, 3) * (70 - 44 * bayShelter(x)) - y
}

/** 1 in front of Menton, fading to 0 on the wilder coast around it. */
function bayShelter(x: number): number {
    const inside = Math.min(x - 1130, 1790 - x) / 70
    return Math.min(1, Math.max(0, inside))
}

/** Approximate distance to the shore: positive on land, negative on water. */
export function landDistance(x: number, y: number): number {
    const wobble = (shoreNoise(x / 34, y / 34) - 0.5) * 22 + (shoreNoise(x / 9, y / 9) - 0.5) * 6
    const islets = insideClosestIslet(x, y) + wobble * 0.55
    if (x < (WEST_COAST + EAST_COAST) / 2) {
        const mouth = Math.max(0, x - 470) * 0.42
        const river = Math.abs(y - saintLaurentY(x)) - 64 - mouth
        const land = Math.min(WEST_COAST - x + ruggedness(y, 1) * 88, SOUTH_COAST - y + ruggedness(x, 4) * 80, river)
        return Math.max(land + wobble, islets, insideEllipse(x, y, SAINTE_HELENE_ISLAND) + wobble * 0.3)
    }
    const swell = Math.exp(-(((x - CHATOU_ISLAND.x) / 205) ** 4)) * 68
    const seine = Math.abs(y - seineY(x)) - 32 - swell - Math.max(0, 1000 - x) * 0.3
    const oise = y < seineY(x) ? Math.abs(x - oiseX(y)) - 16 : Infinity
    const land = Math.min(x - EAST_COAST + ruggedness(y, 2) * 88, southDistance(x, y), seine)
    return Math.max(Math.min(land + wobble * 0.7, oise + wobble * 0.25), islets, insideEllipse(x, y, CHATOU_ISLAND) + wobble * 0.3)
}

function distanceToPath(x: number, y: number, path: Point[]): number {
    let closest = Infinity
    for (let index = 0; index < path.length - 1; index++) {
        const from = path[index]
        const to = path[index + 1]
        const lengthX = to.x - from.x
        const lengthY = to.y - from.y
        const progress = ((x - from.x) * lengthX + (y - from.y) * lengthY) / (lengthX ** 2 + lengthY ** 2)
        const clamped = Math.min(1, Math.max(0, progress))
        const acrossX = x - from.x - lengthX * clamped
        const acrossY = y - from.y - lengthY * clamped
        closest = Math.min(closest, Math.sqrt(acrossX * acrossX + acrossY * acrossY))
    }
    return closest
}

export function distanceToNearestPath(x: number, y: number): number {
    const paths = x < (WEST_COAST + EAST_COAST) / 2 ? MONTREAL_PATHS : CHATOU_PATHS
    return Math.min(...paths.map((path) => distanceToPath(x, y, path)))
}

/** Distance to the nearest path of each pixel, computed around the paths only. */
function mapPathDistances(): Float32Array {
    const margin = 12
    const distances = new Float32Array(WORLD_WIDTH * WORLD_HEIGHT).fill(margin)
    for (const path of [...MONTREAL_PATHS, ...CHATOU_PATHS]) {
        for (let index = 0; index < path.length - 1; index++) {
            const leg = [path[index], path[index + 1]]
            const [left, right] = [Math.min(leg[0].x, leg[1].x) - margin, Math.max(leg[0].x, leg[1].x) + margin]
            const [top, bottom] = [Math.min(leg[0].y, leg[1].y) - margin, Math.max(leg[0].y, leg[1].y) + margin]
            for (let y = Math.max(0, top); y <= Math.min(WORLD_HEIGHT - 1, bottom); y++) {
                for (let x = Math.max(0, left); x <= Math.min(WORLD_WIDTH - 1, right); x++) {
                    const offset = y * WORLD_WIDTH + x
                    distances[offset] = Math.min(distances[offset], distanceToPath(x, y, leg))
                }
            }
        }
    }
    return distances
}

/** Takes a while: runs in a worker, see `terrainLoader.ts`. */
export function paintTerrain(): OffscreenCanvas {
    const canvas = new OffscreenCanvas(WORLD_WIDTH, WORLD_HEIGHT)
    const context = canvas.getContext("2d", { willReadFrequently: true })!
    const image = context.createImageData(WORLD_WIDTH, WORLD_HEIGHT)
    const patches = smoothNoise(21)
    const speckle = seededRandom(99)

    const pathDistances = mapPathDistances()
    const distances = new Float32Array(WORLD_WIDTH * WORLD_HEIGHT)
    for (let y = 0; y < WORLD_HEIGHT; y++)
        for (let x = 0; x < WORLD_WIDTH; x++) distances[y * WORLD_WIDTH + x] = landDistance(x, y)
    const distanceAt = (x: number, y: number) => distances[Math.max(0, y) * WORLD_WIDTH + x]

    const isSandy = (x: number, y: number) =>
        bayShelter(x) > 0 && y > 1000 && southDistance(x, y) < bayShelter(x) * 30 - 3 + (patches(x / 15, y / 15) - 0.5) * 12

    const water = (x: number, y: number, distance: number, grain: number): Rgb => {
        const landAbove = distanceAt(x, y - 5) > 0
        const isBeach = isSandy(x, y - 5)
        if (landAbove && !isBeach) return (x < 800 ? SNOW_BANK : GRASS_BANK)[distanceAt(x, y - 3) > 0 ? 0 : 1]
        if (distance > -2.5 || distanceAt(x, y - 7) > 0) return FOAM
        // Ordered dithering between depth bands gives the pixel art texture
        const dither = (((x & 1) * 2 + ((x ^ y) & 1)) / 4 - 0.4) * 7
        const currents = (patches(x / 44 + 9, y / 38) - 0.5) * 30
        const band = Math.min(3, Math.max(0, Math.floor((-distance + dither + (distance < -16 ? currents : 0)) / 15)))
        // The warm sea fades into the ocean along a slanted, wavy line
        const isWarm = y + (((x ^ y) & 3) - 1.5) * 12 > 1050 + currents * 1.6 + Math.max(0, 1040 - x) * 0.75
        const shades = isWarm ? WARM_WATER : WATER
        const isRipple = grain > 0.35 && patches(x / 13, y / 1.6) > 0.86
        return isRipple ? shades[Math.max(0, band - 1)] : shades[band]
    }

    const land = (x: number, y: number, distance: number, grain: number): Rgb => {
        if (isSandy(x, y)) return SAND[grain > 0.93 ? 2 : patches(x / 22, y / 7) > 0.6 ? 1 : 0]
        const isSnow = x < 800 && insideClosestIslet(x, y) <= -8
        const rink = insideEllipse(x, y, SKATING_RINK)
        if (isSnow && rink > 0) return rink < 2.5 ? ICE[2] : ICE[patches((x + y) / 5, (x - y) / 40) > 0.72 ? 2 : patches(x / 20, y / 9) > 0.5 ? 0 : 1]
        const path = pathDistances[y * WORLD_WIDTH + x] + (patches(x / 7, y / 7) - 0.5) * 3
        if (path < 7 && distance > 2) {
            const [base, alternate, edge] = isSnow ? PLOUGHED : DIRT
            return path > 5.6 ? edge : grain > 0.9 ? alternate : base
        }
        const [base, dark, light] = isSnow ? SNOW : GRASS
        const patch = patches(x / 26, y / 18) + (((x ^ y) & 1) - 0.5) * 0.06
        if (grain > 0.985) return patch > 0.5 ? dark : light
        return patch > 0.66 ? light : patch < 0.32 ? dark : base
    }

    for (let y = 0; y < WORLD_HEIGHT; y++) {
        for (let x = 0; x < WORLD_WIDTH; x++) {
            const distance = distanceAt(x, y)
            const color = (distance > 0 ? land : water)(x, y, distance, speckle())
            const offset = (y * WORLD_WIDTH + x) * 4
            image.data[offset] = color[0]
            image.data[offset + 1] = color[1]
            image.data[offset + 2] = color[2]
            image.data[offset + 3] = 255
        }
    }
    context.putImageData(image, 0, 0)
    paintTufts(context)
    return canvas
}

function paintTufts(context: OffscreenCanvasRenderingContext2D): void {
    const random = seededRandom(5)
    const flowers = ["#ffffff", "#ffe07a", "#f29ab0", "#b9a2e8"]
    for (let index = 0; index < 4200; index++) {
        const x = Math.floor(EAST_COAST + random() * (WORLD_WIDTH - EAST_COAST))
        const y = Math.floor(random() * WORLD_HEIGHT)
        if (landDistance(x, y) < 9 || distanceToNearestPath(x, y) < 11 || y > 1062) continue
        if (random() < 0.3) {
            context.fillStyle = flowers[Math.floor(random() * flowers.length)]
            context.fillRect(x, y - 1, 1, 3)
            context.fillRect(x - 1, y, 3, 1)
            context.fillStyle = "#f7c948"
            context.fillRect(x, y, 1, 1)
        } else {
            context.fillStyle = "#6cab50"
            context.fillRect(x, y, 1, 2)
            context.fillRect(x + 2, y - 1, 1, 3)
        }
    }
    for (let index = 0; index < 900; index++) {
        const x = Math.floor(random() * WEST_COAST)
        const y = Math.floor(random() * WORLD_HEIGHT)
        if (landDistance(x, y) < 9 || distanceToNearestPath(x, y) < 11 || insideEllipse(x, y, SKATING_RINK) > -4) continue
        context.fillStyle = "#d3e0ef"
        context.fillRect(x, y, 4, 1)
        context.fillStyle = "#ffffff"
        context.fillRect(x, y - 1, 3, 1)
    }
}
