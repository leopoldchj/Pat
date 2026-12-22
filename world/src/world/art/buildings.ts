import { Painter } from "./painter"

const OUTLINE = "#4a2f2c"

function window_(art: Painter, x: number, y: number, width = 6, height = 9, frame = "#fff7ea") {
    art.rect(x - 1, y - 1, width + 2, height + 2, frame)
    art.rect(x, y, width, height, "#6fa3c4").rect(x, y, width, 2, "#a9d2e6")
    art.rect(x + width / 2 - 0.5, y, 1, height, frame).rect(x, y + height / 2, width, 1, frame)
}

/** Where the Impressionists had lunch: brick banded with white, and its famous balcony. */
export function maisonFournaise(): HTMLCanvasElement {
    const house = new Painter(112, 104)
    house.rect(24, 4, 7, 16, "#b5543f").rect(23, 3, 9, 3, "#f2e3cf").rect(80, 4, 7, 16, "#b5543f").rect(79, 3, 9, 3, "#f2e3cf")
    house.roof(8, 10, 96, 74, 20, "#66748c", "#566378")
    for (const x of [30, 53, 76]) {
        house.rect(x - 2, 14, 11, 15, "#f2e3cf").rect(x - 3, 13, 13, 2, "#4c586c")
        window_(house, x, 18, 7, 9)
    }
    house.rect(11, 30, 90, 70, "#cf6a4e")
    for (let y = 33; y < 100; y += 4) house.rect(11, y, 90, 1, "#bb5a41")
    for (const y of [30, 50, 74]) house.rect(10, y, 92, 3, "#f7ead6").rect(10, y + 3, 92, 1, "#a64d38")
    for (const x of [11, 97]) for (let y = 34; y < 100; y += 6) house.rect(x, y, 4, 3, "#f7ead6")
    for (const x of [22, 38, 68, 84]) window_(house, x, 37)
    window_(house, 52, 37, 8, 10)
    for (const x of [22, 38, 68, 84]) window_(house, x, 57, 6, 13)
    window_(house, 52, 57, 8, 13)
    // The balcony of the "Déjeuner des canotiers", under its striped awning
    for (let x = 14; x < 98; x += 6) {
        house.rect(x, 51, 3, 6, "#ec7a5c").rect(x + 3, 51, 3, 6, "#fff7ea")
        house.rect(x, 57, 3, 1, "#c95a42").rect(x + 3, 57, 3, 1, "#e3d3bd")
    }
    house.rect(9, 73, 94, 3, "#3f6f66").rect(9, 65, 94, 1, "#3f6f66")
    for (let x = 10; x < 103; x += 3) house.rect(x, 66, 1, 7, "#5a9184")
    house.rect(9, 76, 94, 2, "#8f3f2e")
    house.rect(48, 80, 16, 20, "#fff7ea").rect(50, 82, 12, 18, "#3f6f66").rect(55.5, 82, 1, 18, "#2f554e").rect(51, 84, 4, 7, "#a9d2e6").rect(57, 84, 4, 7, "#a9d2e6")
    for (const x of [20, 34, 72, 86]) window_(house, x, 83, 7, 11)
    house.rect(34, 77, 44, 4, "#fff7ea").rect(36, 78, 40, 2, "#3f6f66")
    for (const x of [17, 31, 69, 83]) house.rect(x, 96, 13, 2, "#8a5c3c").rect(x + 1, 94, 11, 2, "#ef7d8d").rect(x + 3, 94, 2, 1, "#ffe07a").rect(x + 8, 94, 2, 1, "#ffe07a")
    return house.outline(OUTLINE).canvas
}

const TRIPLEX_COLORS = [
    { wall: "#b9604c", shade: "#a35141", trim: "#f3dfc5", door: "#2f6f8c" },
    { wall: "#8f9aa8", shade: "#7e8998", trim: "#f1f1ee", door: "#d9483f" },
    { wall: "#c98a5a", shade: "#b67849", trim: "#fff0d8", door: "#4c7a53" },
    { wall: "#7f5a63", shade: "#6e4c55", trim: "#f0dcd6", door: "#e8ab3f" },
]

/** Montréal flats with their outside staircase. */
export function triplex(variant: number): HTMLCanvasElement {
    const { wall, shade, trim, door } = TRIPLEX_COLORS[variant % TRIPLEX_COLORS.length]
    const house = new Painter(50, 82)
    house.rect(4, 10, 42, 62, wall)
    for (let y = 13; y < 72; y += 3) house.rect(4, y, 42, 1, shade)
    house.rect(2, 7, 46, 5, trim).rect(2, 11, 46, 1, shade)
    for (let x = 5; x < 46; x += 5) house.rect(x, 12, 2, 2, trim)
    house.rect(18, 3, 14, 5, trim).rect(1, 5, 48, 3, "#ffffff").rect(17, 1, 16, 3, "#ffffff")
    for (const y of [17, 36]) {
        window_(house, 9, y, 8, 11, trim)
        window_(house, 21, y, 8, 11, trim)
        house.rect(34, y - 1, 9, 15, trim).rect(35, y, 7, 14, door).rect(36, y + 2, 5, 5, "#a9d2e6")
        house.rect(8, y + 12, 10, 1, "#ffffff").rect(20, y + 12, 10, 1, "#ffffff")
    }
    house.rect(29, 50, 17, 2, "#4c5160").rect(29, 44, 17, 1, "#4c5160").rect(29, 49, 17, 1, "#ffffff")
    for (let x = 29; x < 46; x += 3) house.rect(x, 44, 1, 6, "#4c5160")
    window_(house, 9, 56, 8, 11, trim)
    house.rect(35, 56, 9, 16, trim).rect(36, 57, 7, 15, door).rect(37, 59, 5, 5, "#a9d2e6")
    // Curved staircase from the first floor to the pavement
    for (let step = 0; step < 12; step++) {
        const x = 28 - step * 1.1 - Math.sin((step / 11) * Math.PI) * 4
        const y = 51 + step * 2.4
        house.rect(x, y, 9, 2, "#4c5160").rect(x + 1, y, 7, 1, "#eef4fb")
        house.rect(x, y - 6, 1, 6, "#363a47").rect(x + 8, y - 6, 1, 6, "#363a47")
    }
    return house.outline("#3a3340").canvas
}

export function biosphere(): HTMLCanvasElement {
    const dome = new Painter(72, 68)
    dome.ellipse(36, 33, 31, 31, "#b9dcec").ellipse(31, 27, 20, 19, "#d8eff7")
    dome.rect(20, 40, 32, 20, "#8fa9bb").rect(20, 40, 32, 2, "#f4f8fb").rect(20, 50, 32, 2, "#f4f8fb").rect(33, 34, 5, 26, "#d9483f")
    const inside = (x: number, y: number) => ((x - 36) / 31) ** 2 + ((y - 33) / 31) ** 2 < 1
    for (let y = 2; y < 65; y++) {
        for (let x = 5; x < 67; x++) {
            const isStrut = (x + y) % 9 === 0 || (x - y + 90) % 9 === 0 || y % 9 === 4
            if (inside(x, y) && isStrut) dome.dot(x, y, y < 24 ? "#ffffff" : "#6f93ab")
        }
    }
    dome.rect(16, 62, 40, 3, "#a9b7c6").rect(14, 64, 44, 2, "#ffffff")
    return dome.outline("#41627a").canvas
}

export function mailbox(): { quiet: HTMLCanvasElement; waiting: HTMLCanvasElement } {
    const draw = (hasMail: boolean) => {
        const box = new Painter(26, 34)
        box.rect(11, 18, 4, 14, "#8a5c3c").rect(11, 18, 1, 14, "#6d452c")
        box.ellipse(8, 11, 5, 5, "#f7c948").rect(8, 6, 11, 11, "#f7c948").ellipse(19, 11, 5, 5, "#e3ae2f")
        box.rect(3, 11, 21, 8, "#f7c948").rect(3, 17, 21, 2, "#d99a26").rect(6, 7, 12, 1, "#ffe59a")
        box.rect(6, 11, 9, 5, "#fff7ea").line(6, 11, 10, 14, "#d9a441").line(14, 11, 10, 14, "#d9a441")
        if (hasMail) box.rect(20, 1, 1, 11, "#8e2b42").rect(21, 1, 4, 4, "#ef5b6e").rect(1, 9, 3, 6, "#ffffff")
        else box.rect(17, 13, 7, 1, "#8e2b42").rect(22, 13, 3, 3, "#ef5b6e")
        return box.outline(OUTLINE).canvas
    }
    return { quiet: draw(false), waiting: draw(true) }
}

/** Instant camera spitting out a picture: opens the albums. */
export function camera(): HTMLCanvasElement {
    const art = new Painter(32, 36)
    art.line(12, 20, 6, 34, "#8a5c3c", 2).line(19, 20, 25, 34, "#8a5c3c", 2).line(15, 20, 15, 34, "#6d452c", 2)
    art.rect(4, 4, 24, 16, "#fff7ea").rect(4, 15, 24, 5, "#e6d5bd").rect(5, 3, 22, 1, "#fff7ea")
    for (const [index, color] of ["#ef5b6e", "#f7a14a", "#f7d154", "#6fbf73", "#5aa0d8"].entries()) art.rect(13 + index, 15, 1, 5, color)
    art.ellipse(15.5, 11, 5.5, 5, "#4a4657").ellipse(15.5, 11, 3.5, 3, "#5f8fb8").rect(13, 9, 2, 1, "#ffffff")
    art.rect(23, 6, 3, 3, "#a9d2e6").rect(6, 6, 2, 2, "#ef5b6e")
    art.rect(10, 20, 11, 10, "#ffffff").rect(11, 21, 9, 6, "#8fcbe6").rect(11, 25, 9, 2, "#80c063").rect(17, 22, 2, 2, "#f7d154")
    return art.outline(OUTLINE).canvas
}

/** A nod to Renoir, who painted here. */
export function easel(): HTMLCanvasElement {
    const art = new Painter(30, 38)
    art.line(8, 6, 3, 36, "#8a5c3c", 2).line(21, 6, 26, 36, "#8a5c3c", 2).rect(14, 2, 2, 32, "#6d452c")
    art.rect(4, 6, 22, 17, "#fff7ea").rect(5, 7, 20, 6, "#a9d2e6").rect(5, 13, 20, 4, "#5aa0c8").rect(5, 17, 20, 5, "#80c063")
    art.rect(6, 7, 18, 2, "#ec7a5c").rect(8, 14, 4, 5, "#f7d154").rect(8, 12, 4, 2, "#f6cfae").rect(16, 15, 4, 5, "#355c86").rect(16, 13, 4, 2, "#f6cfae")
    art.rect(12, 14, 5, 1, "#ffffff").rect(3, 23, 24, 2, "#a87550")
    return art.outline(OUTLINE).canvas
}

export function cafeTable(): HTMLCanvasElement {
    const art = new Painter(36, 34)
    art.rect(17, 4, 2, 24, "#8a5c3c")
    for (let row = 0; row < 8; row++) {
        for (let stripe = 0; stripe < 6; stripe++) {
            const half = 4 + row * 1.6
            art.rect(18 - half + (stripe * half) / 3, 2 + row, half / 3 + 1, 1, stripe % 2 ? "#fff7ea" : "#ec7a5c")
        }
    }
    art.ellipse(18, 22, 9, 3.5, "#fff7ea").rect(9, 22, 18, 3, "#e6d5bd").rect(13, 18, 2, 4, "#8e2b42").rect(20, 19, 3, 2, "#f7d154")
    art.rect(3, 20, 5, 6, "#3f6f66").rect(3, 26, 1, 5, "#2f554e").rect(7, 26, 1, 5, "#2f554e")
    art.rect(28, 20, 5, 6, "#3f6f66").rect(28, 26, 1, 5, "#2f554e").rect(32, 26, 1, 5, "#2f554e").rect(17, 26, 2, 6, "#6d452c")
    return art.outline(OUTLINE).canvas
}

export function streetLamp(snowy: boolean): HTMLCanvasElement {
    const art = new Painter(12, 38)
    art.rect(5, 9, 2, 26, "#3f4a57").rect(3, 34, 6, 2, "#3f4a57")
    art.rect(3, 3, 6, 7, "#ffe9a8").rect(3, 3, 6, 1, "#3f4a57").rect(4, 1, 4, 2, "#3f4a57").rect(5, 4, 1, 5, "#ffffff")
    if (snowy) art.rect(3, 1, 6, 1, "#ffffff")
    return art.outline("#27303a").canvas
}

export function picnicBlanket(): HTMLCanvasElement {
    const art = new Painter(62, 28)
    for (let y = 0; y < 24; y++) {
        for (let x = 0; x < 54; x++) {
            const light = (Math.floor(x / 4) + Math.floor(y / 3)) % 2 === 0
            art.dot(2 + x + Math.floor(y / 6), 2 + y, light ? "#fff7ea" : "#ef7d8d")
        }
    }
    art.rect(40, 9, 12, 8, "#c8945f").rect(40, 9, 12, 2, "#e0b27e").rect(42, 5, 8, 1, "#8a5c3c").rect(42, 5, 1, 4, "#8a5c3c").rect(49, 5, 1, 4, "#8a5c3c")
    art.rect(28, 16, 6, 3, "#f7d154").rect(31, 16, 1, 1, "#fff7ea").ellipse(24, 9, 3, 2, "#ffffff").rect(23, 8, 2, 2, "#d9483f")
    return art.outline("#a34a5c").canvas
}
