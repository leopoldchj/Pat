import { Painter, seededRandom } from "./painter"

const OUTLINE_GREEN = "#2f5537"
const OUTLINE_SNOW = "#4c6480"

export function roundTree(seed: number, blossom = false): HTMLCanvasElement {
    const random = seededRandom(seed)
    const tree = new Painter(34, 42)
    const [dark, base, light, spark] = blossom
        ? ["#c9708f", "#e893ab", "#f6b7c6", "#fde0e6"]
        : ["#4a8a48", "#62a653", "#80c063", "#a5d879"]
    tree.rect(15, 28, 4, 12, "#8a5c3c").rect(15, 28, 1, 12, "#6d452c").rect(18, 30, 1, 9, "#a87550")
    tree.ellipse(17, 19, 14, 11, dark).ellipse(16, 16, 13, 11, base)
    tree.ellipse(13, 12, 8, 6, light).ellipse(22, 17, 5, 4, light)
    for (let leaf = 0; leaf < 16; leaf++) {
        const angle = random() * Math.PI * 2
        const radius = Math.sqrt(random())
        tree.rect(16 + Math.cos(angle) * radius * 11, 16 + Math.sin(angle) * radius * 9, 2, 1, random() > 0.5 ? spark : dark)
    }
    return tree.outline(blossom ? "#8d4560" : OUTLINE_GREEN).canvas
}

export function poplar(): HTMLCanvasElement {
    const tree = new Painter(18, 54)
    tree.rect(8, 44, 3, 9, "#8a5c3c")
    tree.ellipse(9, 26, 7, 23, "#4c8b4c").ellipse(8, 24, 5.5, 20, "#66a957").ellipse(7, 18, 3, 12, "#8bc76c")
    for (let row = 8; row < 46; row += 5) tree.rect(9 + (row % 3), row, 3, 1, "#4c8b4c")
    return tree.outline(OUTLINE_GREEN).canvas
}

export function weepingWillow(): HTMLCanvasElement {
    const tree = new Painter(48, 48)
    tree.rect(22, 22, 5, 24, "#7d5638").rect(22, 22, 1, 24, "#60402a")
    tree.ellipse(24, 15, 19, 13, "#6fa650").ellipse(22, 12, 15, 9, "#93c564")
    const strands = [3, 7, 11, 15, 30, 34, 38, 42]
    strands.forEach((x, index) => {
        const length = 20 + ((index * 7) % 9)
        tree.rect(x, 14, 3, length, index % 2 ? "#7db556" : "#93c564")
        tree.rect(x + 1, 14 + length, 1, 3, "#7db556").rect(x + 2, 18, 1, length - 6, "#5f9447")
    })
    return tree.outline(OUTLINE_GREEN).canvas
}

export function snowyPine(height = 40): HTMLCanvasElement {
    const tree = new Painter(28, height)
    tree.rect(12, height - 7, 4, 6, "#6f4b36")
    const tiers = [
        { top: height - 20, half: 12 },
        { top: height - 29, half: 9.5 },
        { top: height - 38, half: 7 },
    ]
    for (const { top, half } of tiers) {
        for (let row = 0; row < 14; row++) {
            const width = (half * (row + 1)) / 14
            tree.rect(14 - width, top + row, width * 2, 1, row > 10 ? "#2f6257" : "#3f7a69")
            const snow = Math.max(0, width - 1 - Math.max(0, row - 7) * 1.6)
            tree.rect(14 - width, top + row, snow * 1.3, 1, row < 8 ? "#ffffff" : "#dce8f5")
        }
    }
    return tree.outline(OUTLINE_SNOW).canvas
}

export function bareTree(): HTMLCanvasElement {
    const tree = new Painter(30, 36)
    const bark = "#7c5a48"
    tree.rect(13, 16, 4, 19, bark).rect(13, 16, 1, 19, "#5c4034")
    tree.line(14, 18, 5, 8, bark, 2).line(15, 17, 24, 6, bark, 2).line(14, 16, 14, 3, bark, 2)
    tree.line(8, 11, 3, 12, bark).line(21, 9, 27, 10, bark).line(14, 9, 18, 4, bark).line(14, 11, 10, 5, bark)
    tree.line(5, 6, 9, 10, "#ffffff").line(24, 4, 19, 10, "#ffffff").rect(14, 1, 2, 2, "#ffffff").rect(2, 11, 4, 1, "#ffffff")
    return tree.outline(OUTLINE_SNOW).canvas
}

export function bush(flower: string | null): HTMLCanvasElement {
    const shrub = new Painter(20, 14)
    shrub.ellipse(10, 9, 8.5, 4.5, "#4f9350").ellipse(9, 7, 7, 4, "#6db35b").ellipse(7, 5, 3.5, 2, "#93cf74")
    if (flower) for (const [x, y] of [[5, 6], [10, 4], [14, 7], [8, 9], [12, 10]]) shrub.rect(x, y, 2, 2, flower)
    return shrub.outline(OUTLINE_GREEN).canvas
}

export function snowman(): HTMLCanvasElement {
    const man = new Painter(24, 32)
    man.ellipse(12, 24, 8, 6.5, "#dbe7f4").ellipse(11, 23, 7, 5.5, "#ffffff")
    man.ellipse(12, 13, 5.5, 5, "#dbe7f4").ellipse(11, 12.5, 5, 4.5, "#ffffff")
    man.rect(8, 2, 8, 6, "#3d4257").rect(6, 7, 12, 2, "#3d4257").rect(8, 5, 8, 1, "#d9483f")
    man.rect(9, 11, 1, 2, "#26232e").rect(13, 11, 1, 2, "#26232e").rect(11, 13, 4, 1, "#f08c3a")
    man.rect(7, 17, 10, 2, "#4d8fc4").rect(14, 18, 2, 5, "#4d8fc4").dot(11, 22, "#26232e").dot(11, 25, "#26232e")
    man.line(4, 20, 1, 15, "#7c5a48").line(19, 20, 22, 15, "#7c5a48")
    return man.outline(OUTLINE_SNOW).canvas
}

export function cloud(seed: number): HTMLCanvasElement {
    const random = seededRandom(seed)
    const puff = new Painter(120, 62)
    const bumps = Array.from({ length: 7 }, (_, index) => ({
        x: 20 + index * 13,
        y: 34 - Math.sin((index / 6) * Math.PI) * 12 + random() * 5,
        radius: 12 + random() * 7,
    }))
    for (const { x, y, radius } of bumps) puff.ellipse(x, y + 5, radius, radius * 0.8, "#c9d9ec")
    for (const { x, y, radius } of bumps) puff.ellipse(x, y + 1, radius, radius * 0.8, "#eaf1fa")
    for (const { x, y, radius } of bumps) puff.ellipse(x - 2, y - 3, radius * 0.72, radius * 0.52, "#ffffff")
    return puff.canvas
}

export function mountRoyal(): HTMLCanvasElement {
    const random = seededRandom(1642)
    const hill = new Painter(300, 150)
    const top = (x: number) =>
        34 + 112 * (1 - Math.exp(-(((x - 140) / 92) ** 2))) + Math.sin(x / 13) * 2.5 + Math.sin(x / 31) * 5
    // The foot of the hill dissolves into the snow around it
    const isDrawn = (x: number, y: number) => y < 122 - Math.abs(x - 140) * 0.05 + (((x * 7 + y * 13) % 16) / 16) * 26
    for (let x = 0; x < 300; x++) {
        const summit = Math.round(top(x))
        for (let y = summit; y < 150; y++) {
            if (!isDrawn(x, y)) continue
            const isShaded = x - 168 + (y - summit) * 0.35 + ((x ^ y) & 3) * 5 > 0
            hill.dot(x, y, y < summit + 1 ? "#9db3cc" : y < summit + 6 ? "#ffffff" : isShaded ? "#d3dfee" : "#e3ecf7")
        }
    }
    const trees = Array.from({ length: 170 }, () => ({ x: 14 + random() * 268, depth: random() }))
        .map(({ x, depth }) => ({ x, y: top(x) + 12 + depth * (136 - top(x)) }))
        .filter(({ x, y }) => y < 140 && !(Math.abs(x - 140) < 26 && y < 82))
        .sort((first, second) => first.y - second.y)
    for (const { x, y } of trees) {
        const tint = random() > 0.35 ? ["#5b8a80", "#47746d"] : ["#8a7768", "#6e5d52"]
        for (let row = 0; row < 9; row++) hill.rect(x - row * 0.45, y - 9 + row, row * 0.9 + 1, 1, tint[row > 5 ? 1 : 0])
        hill.rect(x - 1, y - 9, 2, 3, "#ffffff").rect(x - 3, y - 4, 2, 1, "#ffffff")
    }
    hill.rect(112, 78, 56, 5, "#c8a583").rect(112, 78, 56, 1, "#a98262")
    for (let post = 114; post < 168; post += 6) hill.rect(post, 73, 1, 5, "#8c6a4f")
    hill.rect(112, 73, 56, 1, "#8c6a4f")
    return hill.canvas
}

export function royalCross(): HTMLCanvasElement {
    const cross = new Painter(22, 42)
    cross.rect(9, 2, 4, 38, "#7f8898").rect(3, 10, 16, 4, "#7f8898")
    for (let y = 3; y < 39; y += 3) cross.dot(10, y, "#fff3c0").dot(11, y + 1, "#ffffff")
    for (let x = 4; x < 19; x += 3) cross.dot(x, 11, "#fff3c0")
    return cross.outline("#4c566b").canvas
}

export function iceFloe(width: number): HTMLCanvasElement {
    const ice = new Painter(width + 4, 12)
    ice.ellipse(width / 2 + 2, 7, width / 2, 4, "#b8d8ec").ellipse(width / 2 + 2, 5, width / 2, 3.5, "#ffffff")
    ice.rect(width / 2 - 2, 4, width / 3, 1, "#d8eaf6")
    return ice.canvas
}
