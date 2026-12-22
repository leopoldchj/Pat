import { writeCentred } from "./lettering"
import { Painter } from "./painter"

const OUTLINE = "#3a3340"
const GLASS = "#6fa3c4"
const GLINT = "#a9d2e6"
const SNOW = "#ffffff"

const pane = (art: Painter, x: number, y: number, width: number, height: number, glass = GLASS) =>
    art.rect(x, y, width, height, glass).rect(x, y, width, 2, GLINT)

function bricks(art: Painter, x: number, y: number, width: number, height: number, wall: string, joint: string) {
    art.rect(x, y, width, height, wall)
    for (let row = y + 3; row < y + height; row += 4) art.rect(x, row, width, 1, joint)
}

function sign(art: Painter, text: string, centerX: number, y: number, width: number, board: string, ink: string) {
    art.rect(centerX - width / 2, y, width, 9, board)
    writeCentred(art, text, centerX, y + 2, ink)
}

function awning(art: Painter, x: number, y: number, width: number, height: number, color: string) {
    for (let stripe = 0; stripe < width; stripe += 3) art.rect(x + stripe, y, Math.min(3, width - stripe), height, (stripe / 3) % 2 ? "#fff7ea" : color)
    art.rect(x, y + height, width, 1, "#00000033")
}

const plant = (art: Painter, x: number, y: number) =>
    art.rect(x, y, 4, 3, "#c9674a").rect(x - 1, y - 3, 6, 3, "#4c8a4a").rect(x, y - 5, 2, 3, "#6fb35c").rect(x + 3, y - 5, 2, 2, "#6fb35c")

export function engineeringSchoolOfMontreal(): HTMLCanvasElement {
    const art = new Painter(74, 62)
    bricks(art, 3, 14, 40, 45, "#b9604c", "#a35141")
    art.rect(2, 11, 42, 4, "#e6d5c4").rect(2, 9, 42, 2, SNOW)
    for (const y of [19, 31, 43]) for (const x of [7, 16, 25, 34]) pane(art, x, y, 6, 8)
    // The glass wing
    art.rect(43, 6, 28, 53, "#4c5a6b").rect(42, 4, 30, 2, SNOW)
    for (let y = 9; y < 46; y += 9) for (let x = 45; x < 69; x += 8) pane(art, x, y, 7, 7, (x + y) % 2 ? "#7fb6d6" : "#5f93b8")
    pane(art, 49, 48, 7, 11, "#3f6f8c").rect(57, 48, 7, 11, "#3f6f8c")
    sign(art, "ETS", 23, 1, 22, "#d9302c", "#ffffff")
    art.rect(14, 10, 2, 2, "#4c5a6b").rect(30, 10, 2, 2, "#4c5a6b")
    return art.outline(OUTLINE).canvas
}

/** A former factory turned into flats, with letters on the roof like the old flour mill. */
export function griffintownLofts(): HTMLCanvasElement {
    const art = new Painter(60, 78)
    for (const x of [8, 22, 36, 50]) art.rect(x, 10, 2, 5, "#6b7280")
    sign(art, "GRIFFINTOWN", 30, 2, 54, "#fff2d9", "#c9302c")
    bricks(art, 5, 18, 50, 57, "#9c6650", "#875541")
    art.rect(4, 16, 52, 3, "#d9c3ae").rect(4, 14, 52, 2, SNOW)
    for (const y of [23, 37, 51]) {
        for (const x of [9, 24, 39]) {
            pane(art, x, y, 12, 10)
            art.rect(x + 4, y, 1, 10, "#4a3a3a").rect(x + 8, y, 1, 10, "#4a3a3a").rect(x, y + 5, 12, 1, "#4a3a3a").rect(x - 1, y + 10, 14, 1, SNOW)
        }
    }
    art.rect(24, 63, 12, 12, "#4a3a3a").rect(25, 64, 10, 11, GLASS).rect(30, 64, 1, 11, "#4a3a3a")
    plant(art, 14, 72)
    plant(art, 43, 72)
    return art.outline(OUTLINE).canvas
}

/** Known for the mosaic above its window. */
export function cafeLali(): HTMLCanvasElement {
    const art = new Painter(46, 58)
    bricks(art, 4, 9, 38, 46, "#8f5a4e", "#7c4b41")
    art.rect(3, 6, 40, 4, "#e9d7bd").rect(3, 4, 40, 2, SNOW)
    const tiles = ["#e58a5a", "#f3c766", "#5aa0a8", "#d9604f", "#fff2d9", "#4d7fa8"]
    for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) art.rect(11 + x * 2, 13 + y * 2, 2, 2, tiles[(x * 5 + y * 7 + ((x * y) % 3)) % tiles.length])
    art.rect(10, 12, 26, 1, "#f1dfc6").rect(10, 21, 26, 1, "#f1dfc6")
    sign(art, "LALI", 23, 24, 34, "#fff2d9", "#7c3f33")
    art.rect(7, 35, 20, 17, "#c98a5a")
    pane(art, 9, 37, 16, 13, "#f0c67c").rect(12, 45, 4, 5, "#8a5c3c").rect(18, 42, 3, 8, "#8a5c3c").rect(9, 41, 16, 1, "#c98a5a")
    art.rect(30, 35, 10, 20, "#c98a5a").rect(31, 36, 8, 19, "#5f3b30")
    pane(art, 32, 38, 6, 8)
    plant(art, 25, 52)
    return art.outline(OUTLINE).canvas
}

export function climbingGym(): HTMLCanvasElement {
    const art = new Painter(58, 66)
    art.rect(3, 10, 52, 53, "#5f6b7d").rect(2, 7, 54, 4, "#475263").rect(2, 5, 54, 2, SNOW)
    // The wall is open, so that the climbers can be seen
    art.rect(6, 22, 34, 41, "#e9dcc6").rect(6, 22, 11, 41, "#d8c7ab").line(17, 22, 22, 62, "#c7b394").rect(30, 22, 10, 14, "#c7b394")
    const colors = ["#e2483f", "#f3b63f", "#4fa35c", "#3f86c4", "#a35ec4"]
    for (const [index, [x, y]] of [[9, 27], [13, 34], [8, 41], [12, 49], [9, 56], [20, 26], [25, 32], [21, 40], [27, 46], [23, 54], [32, 26], [36, 31], [32, 40], [36, 48], [31, 56]].entries())
        art.rect(x, y, 3, 2, colors[index % colors.length])
    // Someone halfway up, with their rope
    art.rect(25, 22, 1, 15, "#f7f2e6").rect(24, 36, 4, 4, "#f6cfae").rect(24, 35, 4, 2, "#5b3a2c").rect(23, 40, 5, 6, "#3f86c4").rect(21, 37, 2, 4, "#f6cfae").rect(28, 40, 3, 2, "#f6cfae").rect(22, 46, 3, 4, "#39415a").rect(27, 46, 2, 5, "#39415a")
    art.rect(6, 60, 34, 3, "#4d8fc4")
    sign(art, "BLOC", 29, 11, 30, "#f3b63f", "#33323f")
    art.rect(43, 42, 10, 21, "#33323f")
    pane(art, 44, 44, 8, 19)
    return art.outline(OUTLINE).canvas
}

/** Raw concrete, steel and marble; dogs are welcome on the terrace. */
export function cafeBrut(): HTMLCanvasElement {
    const art = new Painter(58, 50)
    art.rect(3, 7, 48, 40, "#b9b6b0").rect(3, 7, 48, 3, "#cfccc6").rect(2, 4, 50, 3, SNOW)
    for (const [x, y] of [[8, 13], [20, 24], [46, 14], [47, 30], [6, 33], [31, 12]]) art.dot(x, y, "#8f8c86")
    art.rect(3, 21, 48, 1, "#a3a09a").rect(27, 7, 1, 14, "#a3a09a")
    sign(art, "BRUT", 27, 11, 26, "#33323f", "#f7f2e6")
    pane(art, 7, 25, 25, 17, "#f0cf94").rect(7, 36, 25, 3, "#f6f3ee").rect(7, 39, 25, 3, "#8f959e").rect(12, 32, 2, 4, "#6b7280").rect(24, 33, 5, 3, "#f3c63f")
    art.rect(36, 25, 11, 22, "#5c6470")
    pane(art, 37, 27, 9, 20)
    // The regular customer
    art.rect(50, 40, 5, 4, "#c98a5a").rect(53, 37, 4, 4, "#c98a5a").rect(56, 39, 1, 1, "#33323f").rect(52, 37, 2, 2, "#8a5c3c").rect(50, 44, 1, 3, "#c98a5a").rect(54, 44, 1, 3, "#c98a5a").rect(49, 38, 1, 3, "#c98a5a")
    return art.outline(OUTLINE).canvas
}

/** Vietnamese coffee, on a bright corner full of plants. */
export function cafePhin(): HTMLCanvasElement {
    const art = new Painter(50, 62)
    bricks(art, 4, 9, 42, 50, "#e3c79c", "#d2b286")
    art.rect(3, 6, 44, 4, "#3f7a5c").rect(3, 4, 44, 2, SNOW)
    for (const x of [9, 21, 33]) pane(art, x, 13, 8, 10).rect(x - 1, 23, 10, 1, SNOW)
    sign(art, "PHIN", 25, 26, 34, "#3f7a5c", "#fff2d9")
    awning(art, 5, 35, 40, 4, "#d9483f")
    pane(art, 7, 40, 23, 15, "#a8d3c4")
    // The metal filter that gave its name to the place, dripping into a glass
    art.rect(16, 43, 7, 5, "#c5ccd4").rect(15, 47, 9, 1, "#8f98a3").rect(17, 49, 5, 6, "#f3dfc0").rect(17, 51, 5, 4, "#6d4028")
    plant(art, 9, 52)
    plant(art, 25, 52)
    art.rect(33, 40, 10, 19, "#3f7a5c")
    pane(art, 34, 42, 8, 11)
    return art.outline(OUTLINE).canvas
}

export function jeanTalonMarket(): HTMLCanvasElement {
    const art = new Painter(128, 56)
    art.roof(4, 8, 120, 104, 11, "#7c8a99", "#6b7887").rect(12, 6, 104, 3, SNOW)
    sign(art, "JEAN-TALON", 64, 10, 52, "#3f7a4c", "#ffffff")
    for (const x of [6, 44, 82, 120]) art.rect(x, 19, 3, 34, "#5c6470")
    art.rect(9, 19, 111, 16, "#6d5a50")
    const stalls: [string, string[]][] = [
        ["#d9483f", ["#e2483f", "#f3b63f", "#6fb35c"]],
        ["#4c8a4a", ["#f28c3a", "#8e5aa8", "#e2483f"]],
        ["#e0a030", ["#6fb35c", "#f7d154", "#d9604f"]],
    ]
    for (const [index, [color, fruits]] of stalls.entries()) {
        const x = 10 + index * 38
        awning(art, x - 1, 20, 35, 7, color)
        for (const [crate, fruit] of fruits.entries()) {
            const left = x + crate * 11
            art.rect(left, 38, 10, 5, fruit)
            for (let piece = 0; piece < 3; piece++) art.rect(left + 1 + piece * 3, 36, 2, 2, fruit).dot(left + 1 + piece * 3, 36, "#ffffff99")
            art.rect(left, 43, 10, 5, "#b98a5a").rect(left, 45, 10, 1, "#94683f")
        }
        // The seller
        art.rect(x + 15, 29, 4, 4, "#f6cfae").rect(x + 14, 28, 6, 2, color).rect(x + 14, 33, 6, 4, "#fff7ea")
        art.rect(x, 48, 32, 5, "#94683f")
    }
    return art.outline(OUTLINE).canvas
}

/** The university kept the steeple and the porch of the old church. */
export function uqam(): HTMLCanvasElement {
    const art = new Painter(98, 108)
    bricks(art, 3, 52, 92, 53, "#a8705a", "#94604c")
    art.rect(2, 49, 94, 4, "#c98f76").rect(2, 47, 94, 2, SNOW)
    for (const y of [57, 70]) for (const x of [7, 17, 71, 81]) pane(art, x, y, 7, 8)
    for (const x of [7, 71]) pane(art, x, 86, 17, 19, "#7fb6d6").rect(x + 8, 86, 1, 19, "#5c4038")
    const stone = "#d5d0c4"
    art.rect(31, 40, 36, 65, stone).rect(31, 40, 36, 2, "#efece3").rect(34, 42, 1, 63, "#b9b3a5").rect(63, 42, 1, 63, "#b9b3a5")
    // The steeple
    for (let row = 0; row < 24; row++) art.rect(49 - row * 0.28, 6 + row, row * 0.56 + 1, 1, row % 4 === 3 ? "#5f7f78" : "#76a096")
    art.rect(49, 1, 1, 6, "#d9a441").rect(47, 3, 5, 1, "#d9a441").rect(41, 29, 17, 12, stone).rect(40, 28, 19, 2, "#efece3")
    for (const x of [44, 51]) art.rect(x, 32, 4, 8, "#4c4a55").rect(x + 1, 31, 2, 1, "#4c4a55")
    art.ellipse(49, 52, 6, 6, "#8f8a7d").ellipse(49, 52, 4.5, 4.5, "#5f86b8").rect(49, 47, 1, 10, "#d5d0c4").rect(44, 52, 11, 1, "#d5d0c4")
    sign(art, "UQAM", 49, 63, 30, "#2f7fc4", "#ffffff")
    art.ellipse(49, 85, 8, 8, "#8f8a7d").rect(41, 85, 17, 20, "#8f8a7d").ellipse(49, 86, 6, 6, "#5f3b30").rect(43, 86, 13, 19, "#5f3b30").rect(49, 80, 1, 25, "#8f8a7d")
    return art.outline(OUTLINE).canvas
}

export function sainteCatherineStreet(): HTMLCanvasElement {
    const art = new Painter(98, 72)
    const shops = [
        { x: 3, top: 20, wall: "#7f5a63", joint: "#6e4c55", light: "#ff8fc0", window: "#f7b7d3" },
        { x: 34, top: 8, wall: "#c9b79a", joint: "#b8a588", light: "#ffd94a", window: "#f7dc9a" },
        { x: 65, top: 16, wall: "#6d7f94", joint: "#5e6f83", light: "#7fe0d8", window: "#b5ece6" },
    ]
    for (const { x, top, wall, joint, light, window } of shops) {
        bricks(art, x, top, 30, 69 - top, wall, joint)
        art.rect(x - 1, top - 3, 32, 3, "#f1e2cf").rect(x - 1, top - 5, 32, 2, SNOW)
        for (let y = top + 4; y < 34; y += 11) for (const column of [3, 12, 21]) pane(art, x + column, y, 6, 7)
        art.rect(x + 1, 46, 28, 23, "#33323f").rect(x + 1, 46, 28, 1, light)
        art.rect(x + 3, 49, 15, 17, window).rect(x + 20, 49, 7, 20, "#5f86a8").rect(x + 21, 51, 5, 8, GLINT)
        // A dress, a coat and a bag in the windows
        art.rect(x + 6, 53, 3, 3, light).rect(x + 5, 56, 5, 7, light).rect(x + 12, 58, 4, 5, "#8a5c3c").rect(x + 13, 56, 2, 2, "#8a5c3c")
    }
    sign(art, "STE-CATHERINE", 49, 36, 62, "#2c4a6e", "#ffffff")
    return art.outline(OUTLINE).canvas
}
