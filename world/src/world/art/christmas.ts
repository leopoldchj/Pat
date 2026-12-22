import { Painter } from "./painter"
import type { CritterArt } from "./critters"

export function santaHat(): HTMLCanvasElement {
    const hat = new Painter(15, 11)
    for (let row = 0; row < 6; row++) hat.rect(8 - row * 0.9, 2 + row, 3 + row * 1.1, 1, row === 3 ? "#c23a3a" : "#e2483f")
    hat.rect(11, 3, 2, 2, "#ffffff").rect(2, 7, 11, 2, "#ffffff").rect(2, 8, 11, 1, "#e3e9f2")
    return hat.outline("#6e2430").canvas
}

function wearHat(drawing: HTMLCanvasElement, hat: HTMLCanvasElement): HTMLCanvasElement {
    const rise = 6
    return new Painter(drawing.width, drawing.height + rise)
        .stamp(drawing, 0, rise)
        .stamp(hat, (drawing.width - hat.width) / 2, 0).canvas
}

export function dressForChristmas({ awake, asleep }: CritterArt): CritterArt {
    const hat = santaHat()
    return { awake: wearHat(awake, hat), asleep: wearHat(asleep, hat) }
}

/** Two states, alternated to make the lights twinkle. */
export function christmasTree(isTwinkling: boolean): HTMLCanvasElement {
    const tree = new Painter(56, 82)
    tree.rect(25, 70, 6, 7, "#7d5638")
    const tiers = [{ top: 42, half: 24 }, { top: 28, half: 19 }, { top: 14, half: 13 }]
    for (const { top, half } of tiers) {
        for (let row = 0; row < 29; row++) {
            const width = (half * (row + 1)) / 29
            tree.rect(28 - width, top + row, width * 2, 1, row > 24 ? "#2c6b4a" : "#3c8a5a").rect(28 - width, top + row, width * 0.6, 1, row > 24 ? "#3c8a5a" : "#58aa6c")
        }
    }
    const colors = ["#ff6b6b", "#ffd94a", "#6fc3ff", "#ff9ecb", "#ffffff"]
    let index = 0
    for (let y = 26; y < 70; y += 7) {
        const tier = tiers.find(({ top }) => y >= top + 5)!
        const half = (tier.half * (y - tier.top)) / 29 - 2
        for (let x = 28 - half + (index % 2) * 3; x < 28 + half; x += 7) {
            const color = colors[index++ % colors.length]
            const isLit = index % 2 === (isTwinkling ? 0 : 1)
            tree.rect(x, y + Math.sin(x / 5) * 1.5, 2, 2, isLit ? color : "#c9862f")
        }
    }
    tree.rect(27, 5, 2, 12, "#ffd94a").rect(22, 9, 12, 2, "#ffd94a").rect(24, 7, 8, 6, "#ffd94a").rect(26, 8, 3, 3, "#fff6c2")
    const gift = (x: number, y: number, width: number, height: number, color: string, ribbon: string) =>
        tree.rect(x, y, width, height, color).rect(x + width / 2 - 1, y, 2, height, ribbon).rect(x, y + height / 2 - 1, width, 1, ribbon).rect(x + width / 2 - 3, y - 2, 2, 2, ribbon).rect(x + width / 2 + 1, y - 2, 2, 2, ribbon)
    gift(8, 69, 11, 9, "#e2483f", "#ffffff")
    gift(35, 67, 13, 11, "#4d8fc4", "#ffd94a")
    gift(20, 73, 8, 6, "#ffd94a", "#e2483f")
    return tree.outline("#22452f").canvas
}

export function santaSleigh(): HTMLCanvasElement {
    const art = new Painter(108, 40)
    art.rect(8, 18, 26, 11, "#d9483f").rect(6, 13, 4, 10, "#d9483f").rect(8, 18, 26, 2, "#ffd98a").rect(32, 21, 5, 8, "#d9483f")
    art.rect(6, 33, 34, 2, "#d9a441").rect(39, 29, 2, 5, "#d9a441").rect(12, 29, 2, 4, "#d9a441").rect(28, 29, 2, 4, "#d9a441")
    art.ellipse(14, 14, 7, 7, "#a8643c").rect(12, 6, 5, 2, "#ffd94a").rect(18, 11, 4, 5, "#6fbf73")
    art.rect(23, 11, 9, 9, "#e2483f").rect(24, 5, 6, 6, "#f6cfae").rect(23, 8, 8, 5, "#ffffff").rect(23, 3, 8, 2, "#ffffff").rect(23, 0, 6, 3, "#e2483f").rect(21, 1, 2, 2, "#ffffff").dot(28, 6, "#33231f").rect(31, 14, 5, 2, "#e2483f")
    for (const x of [52, 78]) {
        art.line(34, 17, x + 12, 19, "#8a5c3c").ellipse(x + 8, 22, 9, 4.5, "#b97a4b").rect(x + 14, 12, 5, 9, "#b97a4b").rect(x + 15, 10, 8, 5, "#c58a58")
        art.line(x + 3, 25, x - 2, 32, "#8a5c3c", 2).line(x + 14, 25, x + 20, 31, "#8a5c3c", 2).line(x + 16, 9, x + 13, 3, "#e8dcc4").line(x + 14, 6, x + 11, 5, "#e8dcc4").line(x + 18, 9, x + 19, 3, "#e8dcc4")
        art.dot(x + 19, 11, "#33231f").rect(x + 22, 12, 2, 2, x === 78 ? "#ff3b3b" : "#4a2c22").rect(x + 13, 17, 5, 2, "#e2483f")
    }
    return art.outline("#33323f").canvas
}

/** Swag of coloured bulbs, `phase` choosing which ones are lit. */
export function garland(width: number, phase: 0 | 1): HTMLCanvasElement {
    const swag = new Painter(width, 9)
    const colors = ["#ff6b6b", "#ffd94a", "#7fe08a", "#6fc3ff"]
    const drop = (x: number) => 1 + Math.abs(Math.sin((x / 22) * Math.PI)) * 4
    for (let x = 0; x < width; x++) swag.dot(x, drop(x), "#2c5b43")
    for (let x = 1, index = 0; x < width - 1; x += 5, index++) swag.rect(x, drop(x) + 1, 2, 2, index % 2 === phase ? colors[index % 4] : "#8f6b4a")
    return swag.canvas
}
