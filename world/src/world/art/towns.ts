import { Painter, seededRandom } from "./painter"

const OUTLINE = "#4a2f2c"
const STONE = { base: "#f1e2c4", shade: "#dcc7a0", dark: "#b79f78", light: "#fff6e2" }
const SLATE = ["#6b7890", "#5b687f"] as const

function pane(art: Painter, x: number, y: number, width: number, height: number, color = "#6f9fbe") {
    art.rect(x, y, width, height, color).rect(x, y, width, 1, "#a9d2e6")
}

/** The royal palace, long and symmetrical. */
export function compiegneCastle(): HTMLCanvasElement {
    const art = new Painter(152, 66)
    art.roof(4, 12, 144, 136, 9, ...SLATE).rect(4, 21, 144, 40, STONE.base).rect(4, 21, 144, 2, STONE.light).rect(4, 39, 144, 2, STONE.shade).rect(4, 59, 144, 3, STONE.dark)
    for (const x of [16, 34, 116, 134]) art.rect(x, 6, 4, 9, STONE.shade).rect(x - 1, 5, 6, 2, "#b5644c")
    for (let x = 9; x < 146; x += 9) {
        if (x > 52 && x < 96) continue
        pane(art, x, 26, 5, 10)
        pane(art, x, 44, 5, 12)
        art.rect(x - 1, 36, 7, 1, STONE.shade)
    }
    art.rect(54, 17, 44, 44, STONE.light)
    for (let row = 0; row < 12; row++) art.rect(76 - row * 2.1, 6 + row, row * 4.2 + 1, 1, row > 9 ? STONE.shade : STONE.base)
    art.ellipse(76, 14, 3, 2.5, "#d9a441")
    for (let x = 57; x < 96; x += 7) art.rect(x, 21, 3, 38, "#ffffff").rect(x + 2, 21, 1, 38, STONE.shade)
    for (let x = 61; x < 92; x += 7) pane(art, x, 25, 3, 11)
    for (let x = 61; x < 92; x += 7) art.rect(x, 42, 3, 17, x === 75 ? "#3f6f66" : "#6f9fbe")
    art.rect(50, 60, 52, 3, STONE.shade).rect(46, 62, 60, 2, STONE.dark)
    return art.outline(OUTLINE).canvas
}

/** Town hall with its belfry, where three little figures strike the hours. */
export function compiegneTownHall(): HTMLCanvasElement {
    const art = new Painter(72, 104)
    art.roof(8, 34, 56, 44, 20, ...SLATE).rect(9, 54, 54, 46, STONE.base)
    for (const x of [7, 57]) {
        art.rect(x, 46, 8, 54, STONE.shade)
        for (let row = 0; row < 16; row++) art.rect(x + 4 - row * 0.28, 30 + row, row * 0.56 + 1, 1, SLATE[row % 2])
    }
    for (const x of [18, 45]) art.rect(x, 40, 9, 14, STONE.base).rect(x + 2, 36, 5, 4, STONE.base).rect(x + 4, 33, 1, 3, STONE.base) && pane(art, x + 2, 43, 5, 8)
    art.rect(28, 26, 16, 74, STONE.light).rect(42, 26, 2, 74, STONE.shade)
    for (let row = 0; row < 20; row++) art.rect(36 - row * 0.42, 6 + row, row * 0.84 + 1, 1, SLATE[row % 2])
    art.rect(35.5, 1, 1, 6, "#d9a441").rect(26, 25, 20, 2, STONE.dark)
    art.ellipse(36, 34, 5, 5, "#ffffff").rect(36, 31, 1, 4, "#33231f").rect(36, 34, 3, 1, "#33231f")
    for (const [x, color] of [[30, "#d9483f"], [35, "#4d8fc4"], [40, "#6fbf73"]] as const) art.rect(x, 44, 3, 5, color).rect(x, 42, 3, 2, "#f6cfae")
    art.rect(28, 49, 16, 1, STONE.dark)
    for (const x of [18, 48]) for (const y of [60, 78]) pane(art, x, y, 7, 12)
    pane(art, 33, 56, 7, 12)
    art.rect(31, 80, 11, 20, STONE.dark).rect(32, 82, 9, 18, "#7d5638").rect(36, 82, 1, 18, "#5c3d28").rect(9, 73, 54, 2, STONE.shade)
    return art.outline(OUTLINE).canvas
}

const LETTERS: Record<string, string[]> = {
    U: ["#..#", "#..#", "#..#", "#..#", ".##."],
    T: ["###", ".#.", ".#.", ".#.", ".#."],
    C: [".###", "#...", "#...", "#...", ".###"],
}

export function engineeringSchool(): HTMLCanvasElement {
    const art = new Painter(88, 62)
    art.rect(4, 18, 80, 40, "#f4f5f3").rect(4, 18, 80, 2, "#ffffff").rect(4, 56, 80, 2, "#b9bfc4").rect(2, 15, 84, 3, "#8f9aa6")
    for (const y of [23, 34, 45]) {
        for (let x = 8; x < 80; x += 6) if (x < 34 || x > 52 || y < 40) pane(art, x, y, 5, 7, (x + y) % 5 ? "#6f9fbe" : "#8fc0d8")
        art.rect(4, y + 8, 80, 1, "#d5dadb")
    }
    art.rect(28, 3, 32, 13, "#ffd22e").rect(28, 14, 32, 2, "#d9a51c")
    let cursor = 33
    for (const letter of "UTC") {
        LETTERS[letter].forEach((row, y) => [...row].forEach((cell, x) => cell === "#" && art.rect(cursor + x * 1.5, 5 + y * 1.6, 1.6, 1.6, "#2d2a33")))
        cursor += LETTERS[letter][0].length * 1.5 + 2.5
    }
    art.rect(35, 43, 18, 15, "#3f4a57").rect(37, 45, 6, 13, "#a9d2e6").rect(45, 45, 6, 13, "#a9d2e6").rect(32, 41, 24, 2, "#ffd22e")
    // Bicycles, as in any student town
    for (const x of [62, 72]) art.ellipse(x, 57, 2, 2, "#2d2a33").ellipse(x + 6, 57, 2, 2, "#2d2a33").line(x, 56, x + 3, 53, "#d9483f").line(x + 3, 53, x + 6, 56, "#d9483f")
    return art.outline(OUTLINE).canvas
}

function cathedral(): Painter {
    const art = new Painter(92, 104)
    const tower = (x: number, top: number, width: number) => {
        art.rect(x, top, width, 100 - top, STONE.base).rect(x + width - 3, top, 3, 100 - top, STONE.shade).rect(x - 1, top - 1, width + 2, 2, STONE.light)
        for (let level = top + 5; level < 58; level += 17) {
            for (const gap of [3, width / 2 + 1]) art.rect(x + gap, level, width / 2 - 4, 12, "#6a5a5e").rect(x + gap, level, width / 2 - 4, 1, STONE.dark)
            art.rect(x - 1, level + 13, width + 2, 2, STONE.light)
        }
    }
    tower(36, 2, 18)
    tower(8, 12, 22)
    tower(62, 12, 22)
    // Stone oxen leaning out of the towers
    for (const [x, y] of [[5, 26], [24, 26], [59, 26], [79, 26], [5, 43], [79, 43]]) {
        art.rect(x, y, 7, 5, "#fffaf0").rect(x + 1, y + 4, 5, 2, "#e8c3ae").dot(x + 1, y + 1, "#33231f").dot(x + 5, y + 1, "#33231f").dot(x - 1, y - 1, STONE.dark).dot(x + 7, y - 1, STONE.dark)
    }
    art.rect(28, 40, 36, 60, STONE.light)
    for (let row = 0; row < 9; row++) art.rect(46 - row * 2, 32 + row, row * 4 + 1, 1, STONE.base)
    art.ellipse(46, 55, 10, 10, STONE.dark).ellipse(46, 55, 8.5, 8.5, "#5a78ac").ellipse(46, 55, 3, 3, "#ef7d8d")
    for (const [dx, dy] of [[0, -6], [5, -3], [5, 3], [0, 6], [-5, 3], [-5, -3]]) art.rect(45 + dx, 54 + dy, 2, 2, "#ffd98a")
    for (const x of [14, 38, 62]) {
        for (let row = 0; row < 10; row++) art.rect(x + 8 - row * 0.9, 68 + row, row * 1.8 + 1, 1, STONE.light)
        art.rect(x - 1, 78, 18, 22, STONE.shade).ellipse(x + 8, 83, 6, 6, "#7a6664").rect(x + 2, 83, 12, 17, "#7a6664").rect(x + 4, 85, 8, 15, "#6b3f33").rect(x + 8, 85, 1, 15, "#4a2b24")
    }
    return art.outline("#6b5044")
}

/** The "crowned mountain": a hill, its walls, the old town and the cathedral on top. */
export function laonHill(): HTMLCanvasElement {
    const random = seededRandom(1155)
    const art = new Painter(272, 214)
    const top = (x: number) => 104 + Math.max(0, Math.abs(x - 136) - 84) ** 1.55 * 0.32 + Math.sin(x / 9) * 1.5
    const isDrawn = (x: number, y: number) => y < 196 - Math.max(0, Math.abs(x - 136) - 84) * 0.9 + (((x * 7 + y * 13) % 16) / 16) * 16
    for (let x = 0; x < 272; x++) {
        const edge = Math.round(top(x))
        for (let y = edge; y < 214; y++) {
            if (!isDrawn(x, y)) continue
            const isShaded = x - 176 + (y - edge) * 0.3 + ((x ^ y) & 3) * 6 > 0
            art.dot(x, y, y < edge + 1 ? "#4f8f4b" : y < edge + 4 ? "#a5d879" : isShaded ? "#6fae55" : "#7dbb5e")
        }
    }
    art.stamp(cathedral().canvas, 90, 8)
    const roofs = ["#c9674a", "#b5563f", "#7a869b", "#d07d55"]
    const house = (x: number, y: number) => {
        const width = 13 + Math.floor(random() * 5)
        const color = roofs[Math.floor(random() * roofs.length)]
        art.rect(x, y, width, 12, random() > 0.5 ? "#fbeed3" : "#f0d9b5").roof(x - 1, y - 7, width + 2, width - 5, 7, color, "#9d4a37")
        pane(art, x + 2, y + 3, 3, 4)
        pane(art, x + width - 5, y + 3, 3, 4)
        art.rect(x + width / 2 - 1, y + 6, 3, 6, "#7d5638")
    }
    for (const x of [44, 60, 76, 182, 198, 213]) house(x, 98 + (x % 3))
    for (const x of [52, 70, 88, 170, 188, 205]) house(x, 108 + (x % 4))
    // Ramparts
    for (let x = 34; x < 240; x++) {
        const y = 120 + Math.abs(x - 136) * 0.06
        if (x > 126 && x < 148) continue
        art.rect(x, y, 1, 11, x % 5 === 0 ? STONE.dark : STONE.shade).rect(x, y, 1, 2, x % 6 < 3 ? STONE.light : STONE.shade)
    }
    art.rect(124, 113, 6, 19, STONE.base).rect(145, 113, 6, 19, STONE.base).rect(130, 116, 15, 16, STONE.shade).ellipse(137, 125, 5, 6, "#5c4a44").rect(133, 125, 9, 7, "#5c4a44")
    for (const x of [123, 144]) for (let row = 0; row < 6; row++) art.rect(x + 4 - row * 0.7, 107 + row, row * 1.4 + 1, 1, SLATE[row % 2])
    // The road winds down the slope
    for (let step = 0; step < 260; step++) {
        const progress = step / 260
        art.rect(131 + Math.sin(progress * 9) * (22 * (1 - progress)), 132 + progress * 72, 10, 2, step % 9 ? "#e6cd9d" : "#dcc08d")
    }
    for (let index = 0; index < 46; index++) {
        const x = 16 + random() * 240
        const y = top(x) + 34 + random() * 44
        if (Math.abs(x - 136) < 36 || y > 186) continue
        art.ellipse(x, y - 4, 5, 4.5, "#4a8a48").ellipse(x - 1, y - 5, 3.5, 3, "#80c063").rect(x, y, 1, 3, "#6d452c")
    }
    return art.canvas
}

export function mumsHouse(): HTMLCanvasElement {
    const art = new Painter(56, 54)
    art.rect(38, 4, 6, 14, "#b5644c").rect(37, 3, 8, 2, STONE.light)
    art.roof(4, 8, 48, 32, 17, "#c9674a", "#b5563f").rect(7, 25, 42, 25, "#fff3dc").rect(7, 48, 42, 2, STONE.shade)
    art.rect(22, 11, 12, 12, "#fff3dc").roof(20, 7, 16, 6, 6, "#c9674a", "#b5563f")
    pane(art, 25, 14, 6, 7)
    for (const x of [12, 38]) {
        pane(art, x, 30, 7, 9)
        art.rect(x - 3, 30, 2, 9, "#5a9184").rect(x + 8, 30, 2, 9, "#5a9184").rect(x - 1, 40, 9, 2, "#8a5c3c")
        for (let flower = 0; flower < 4; flower++) art.rect(x - 1 + flower * 2, 38 + (flower % 2), 2, 2, flower % 2 ? "#ffe07a" : "#ef7d8d")
    }
    art.rect(23, 33, 10, 17, "#d9483f").rect(25, 35, 6, 5, "#a9d2e6").dot(31, 43, "#ffd98a")
    art.rect(25, 28, 2, 2, "#ef5b6e").rect(29, 28, 2, 2, "#ef5b6e").rect(25, 29, 6, 2, "#ef5b6e").rect(26, 31, 4, 1, "#ef5b6e")
    return art.outline(OUTLINE).canvas
}

/** Menton's old town: warm façades piled up to the Saint-Michel bell tower. */
export function mentonOldTown(): HTMLCanvasElement {
    const random = seededRandom(1861)
    const art = new Painter(208, 158)
    const facades = ["#f5a65b", "#f7c873", "#ef8a6a", "#f3b6a0", "#fbd98f", "#e9785f", "#f6d3b0", "#f2996e"]
    const shutters = ["#5a9184", "#4f86a6", "#6b9f6d"]

    art.rect(98, 12, 14, 70, "#fbd98f").rect(109, 12, 3, 70, "#e6b965").rect(96, 30, 18, 2, "#fff6e2").rect(96, 48, 18, 2, "#fff6e2")
    art.ellipse(105, 11, 6, 6, "#7fae9c").rect(104.5, 1, 1, 6, "#d9a441").rect(102, 18, 6, 9, "#6a5a5e").rect(102, 35, 6, 9, "#6a5a5e").ellipse(105, 56, 4, 4, "#ffffff").rect(105, 53, 1, 4, "#33231f")
    art.rect(64, 48, 32, 40, "#fff0cf").rect(64, 48, 32, 2, "#e6b965")
    for (let row = 0; row < 9; row++) art.rect(80 - row * 1.8, 39 + row, row * 3.6 + 1, 1, "#f7c873")
    art.rect(75, 66, 10, 20, "#6b3f33").ellipse(80, 57, 3.5, 3.5, "#5a78ac")

    const tiers = [
        { y: 66, from: 46, to: 160, height: 34 },
        { y: 84, from: 26, to: 182, height: 38 },
        { y: 104, from: 8, to: 200, height: 48 },
    ]
    for (const { y, from, to, height } of tiers) {
        for (let x = from; x < to - 10; ) {
            const width = Math.min(15 + Math.floor(random() * 8), to - x)
            const top = y + Math.floor(random() * 9) - (y > 100 ? 4 : 0)
            const color = facades[Math.floor(random() * facades.length)]
            const shutter = shutters[Math.floor(random() * shutters.length)]
            const bottom = Math.min(154, y + height + 6)
            art.rect(x, top, width, bottom - top, color).rect(x + width - 2, top, 2, bottom - top, "#00000018")
            art.rect(x - 1, top - 3, width + 2, 3, "#cf6a4e").rect(x - 1, top - 1, width + 2, 1, "#a94c38")
            for (let row = top + 5; row < bottom - 10; row += 12) {
                for (let column = x + 3; column < x + width - 5; column += 7) {
                    pane(art, column, row, 3, 5, "#5d7f99")
                    art.rect(column - 1, row, 1, 5, shutter).rect(column + 3, row, 1, 5, shutter)
                }
            }
            x += width
        }
    }
    // Arcades along the promenade
    for (let x = 12; x < 184; x += 14) art.ellipse(x + 5, 147, 4, 4, "#7a4a3a").rect(x + 1, 147, 8, 7, "#7a4a3a").rect(x + 2, 150, 6, 4, "#ffd98a")
    return art.outline("#8a4b3b").canvas
}

/** The Alps come down almost to the beach. */
export function alps(): HTMLCanvasElement {
    const random = seededRandom(9)
    const art = new Painter(270, 176)
    const peaks = [{ x: 142, y: 10, slope: 1.05 }, { x: 60, y: 52, slope: 1.15 }, { x: 206, y: 42, slope: 1.2 }]
    const foot = (x: number, y: number) =>
        160 - Math.max(0, Math.abs(x - 135) - 72) * 0.95 + (((x * 7 + y * 13) % 16) / 16) * 16
    // One peak after the other, the farthest first, so that they overlap naturally
    for (const peak of peaks) {
        for (let x = 0; x < 270; x++) {
            const ridge = peak.y + Math.max(0, Math.abs(x - peak.x) - 11) * peak.slope
            const top = Math.round(ridge + Math.sin(x / 3.1) * 2 + Math.sin(x / 7.7) * 3.5)
            for (let y = top; y < Math.min(176, foot(x, y)); y++) {
                const isShaded = x - peak.x - (y - peak.y) * 0.12 + Math.sin(y / 6) * 5 + ((x ^ y) & 1) * 3 > 2
                const snowLine = 48 + Math.sin(x / 4) * 5 + Math.sin(x / 9) * 4
                const treeLine = 104 + Math.sin(x / 11) * 7 + ((x ^ y) & 3) * 3
                const [light, dark] = y < snowLine ? ["#ffffff", "#d3e0ef"] : y > treeLine ? ["#79b35f", "#68a457"] : ["#b3aeb3", "#918d9c"]
                art.dot(x, y, y === top && y < treeLine ? "#77748a" : isShaded ? dark : light)
            }
        }
    }
    for (let index = 0; index < 70; index++) {
        const x = 14 + random() * 242
        const y = 122 + random() * 36
        if (y > foot(x, 0) - 4) continue
        for (let row = 0; row < 9; row++) art.rect(x - row * 0.45, y - 9 + row, row * 0.9 + 1, 1, row > 5 ? "#3a6f49" : "#4c8755")
    }
    return art.canvas
}

export function lemonTree(seed: number): HTMLCanvasElement {
    const random = seededRandom(seed)
    const art = new Painter(30, 34)
    art.rect(13, 22, 4, 10, "#8a5c3c").rect(13, 22, 1, 10, "#6d452c")
    art.ellipse(15, 14, 12, 10, "#3f8a4c").ellipse(14, 12, 11, 9, "#57a557").ellipse(11, 8, 6, 4, "#7cc46a")
    for (let index = 0; index < 9; index++) {
        const angle = (index / 9) * Math.PI * 2 + random()
        const radius = 0.35 + random() * 0.55
        const [x, y] = [14 + Math.cos(angle) * radius * 10, 12 + Math.sin(angle) * radius * 8]
        art.rect(x, y, 3, 3, "#ffd94a").dot(x, y, "#fff0a3").dot(x + 2, y + 2, "#e0a826")
    }
    return art.outline("#2b5b38").canvas
}

export function palmTree(): HTMLCanvasElement {
    const art = new Painter(38, 54)
    for (let y = 14; y < 52; y++) art.rect(18 + Math.sin(y / 16) * 2, y, 3, 1, y % 4 ? "#a87550" : "#7d5638")
    for (const [dx, dy] of [[-16, 6], [-13, -5], [-6, -10], [6, -10], [13, -5], [16, 6]]) {
        for (let step = 0; step <= 16; step++) {
            const progress = step / 16
            const x = 19 + dx * progress
            const y = 13 + dy * progress + progress * progress * 7
            art.rect(x, y, 2, 4 - progress * 2, step % 3 ? "#5aa552" : "#86c866")
        }
    }
    art.ellipse(19, 14, 3, 2.5, "#c98a3f")
    return art.outline("#2f5537").canvas
}

export function beachParasol(color: string): HTMLCanvasElement {
    const art = new Painter(38, 34)
    art.rect(20, 24, 15, 6, "#ffffff").rect(20, 24, 15, 2, color).rect(20, 28, 15, 1, color)
    art.rect(15, 6, 2, 25, "#fff7ea")
    for (let row = 0; row < 9; row++) {
        const half = 3 + row * 1.35
        for (let stripe = 0; stripe < 6; stripe++) art.rect(16 - half + (stripe * half) / 3, 3 + row, half / 3 + 1, 1, stripe % 2 ? "#ffffff" : color)
    }
    return art.outline(OUTLINE).canvas
}

/** Nod to the Lemon Festival, with its sculptures made of real fruit. */
export function giantLemon(): HTMLCanvasElement {
    const art = new Painter(54, 62)
    art.rect(9, 48, 36, 10, "#f79a3b").rect(9, 48, 36, 2, "#ffb964").rect(6, 56, 42, 3, "#5fa84f")
    for (let x = 11; x < 44; x += 5) art.rect(x, 51, 3, 3, "#ffd94a")
    art.ellipse(27, 30, 19, 17, "#f0bd2f").ellipse(26, 28, 18, 16, "#ffd94a").ellipse(19, 21, 6, 5, "#fff0a3").ellipse(8, 32, 4, 3, "#ffd94a").ellipse(46, 28, 4, 3, "#f0bd2f")
    for (let index = 0; index < 40; index++) art.dot(13 + ((index * 17) % 29), 18 + ((index * 11) % 23), "#f3c93a")
    art.rect(26, 8, 2, 7, "#5f7f3a").ellipse(34, 9, 7, 3, "#5fa84f").ellipse(33, 8, 5, 1.5, "#93cf74")
    art.rect(20, 27, 2, 4, "#3a2622").rect(31, 27, 2, 4, "#3a2622").rect(24, 33, 5, 1, "#7a4a1f").dot(23, 32, "#7a4a1f").dot(29, 32, "#7a4a1f").rect(16, 32, 3, 2, "#f79a6b").rect(34, 32, 3, 2, "#f79a6b")
    return art.outline("#8a5a1c").canvas
}

export function lighthouse(): HTMLCanvasElement {
    const art = new Painter(26, 64)
    for (let y = 18; y < 60; y++) {
        const half = 4 + (y - 18) * 0.09
        art.rect(13 - half, y, half * 2, 1, Math.floor((y - 18) / 8) % 2 ? "#ffffff" : "#d9483f").rect(13 + half - 2, y, 2, 1, "#00000022")
    }
    art.rect(7, 16, 12, 2, "#3f4a57").rect(9, 9, 8, 7, "#ffe9a8").rect(12.5, 9, 1, 7, "#3f4a57").roof(8, 4, 10, 2, 5, "#d9483f", "#b23c3a").rect(11, 50, 4, 9, "#3f4a57")
    return art.outline("#33323f").canvas
}

export function beluga(): HTMLCanvasElement {
    const art = new Painter(44, 22)
    art.ellipse(20, 14, 15, 5.5, "#ffffff").ellipse(9, 11, 6, 6, "#ffffff").ellipse(22, 17, 12, 2.5, "#d5e6f2")
    art.line(33, 13, 40, 7, "#ffffff", 2).line(37, 10, 42, 12, "#ffffff", 2).rect(8, 10, 2, 2, "#2f4358").rect(4, 14, 4, 1, "#7fa3ba").rect(10, 13, 2, 1, "#f5b3a6")
    return art.outline("#5b87a6").canvas
}

export function sailboat(color: string): HTMLCanvasElement {
    const art = new Painter(38, 46)
    art.rect(6, 35, 26, 4, "#ffffff").rect(9, 39, 20, 2, color).rect(18, 3, 1, 32, "#8a5c3c")
    for (let row = 0; row < 26; row++) art.rect(20, 6 + row, row * 0.46 + 1, 1, "#fffaf0").rect(17 - row * 0.36, 8 + row, row * 0.36, 1, color)
    return art.outline("#33505f").canvas
}
