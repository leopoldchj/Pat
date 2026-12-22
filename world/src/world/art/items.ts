import { Painter } from "./painter"

const OUTLINE = "#4a2f2c"

const envelope_ = (art: Painter, x: number, y: number) =>
    art.rect(x, y, 9, 6, "#ffffff").line(x, y, x + 4, y + 3, "#d9a441").line(x + 8, y, x + 4, y + 3, "#d9a441").rect(x + 4, y + 3, 1, 1, "#ef5b6e")

export function envelope(): HTMLCanvasElement {
    return envelope_(new Painter(13, 10), 2, 2).outline("#8e2b42").canvas
}

function picture(art: Painter, x: number, y: number, sky = "#a9d2e6", ground = "#80c063") {
    art.rect(x, y, 8, 9, "#ffffff").rect(x + 1, y + 1, 6, 4, sky).rect(x + 1, y + 4, 6, 2, ground)
}

export function snowyMailbox(): HTMLCanvasElement {
    const art = new Painter(28, 42)
    art.rect(6, 12, 16, 25, "#d9382f").rect(19, 12, 3, 25, "#b02a28").ellipse(14, 12, 8, 6, "#d9382f").rect(6, 36, 3, 4, "#7a2226").rect(19, 36, 3, 4, "#7a2226")
    art.rect(8, 14, 12, 3, "#7a2226").rect(8, 14, 12, 1, "#4a1a1e").ellipse(14, 7, 8, 3, "#ffffff").rect(5, 8, 18, 2, "#ffffff").rect(7, 10, 2, 2, "#ffffff").rect(17, 10, 3, 2, "#ffffff")
    envelope_(art, 9, 21)
    art.rect(2, 38, 24, 2, "#ffffff")
    return art.outline(OUTLINE).canvas
}

export function photoBooth(): HTMLCanvasElement {
    const art = new Painter(44, 56)
    art.rect(4, 12, 36, 41, "#4d8fc4").rect(37, 12, 3, 41, "#3b74a3").rect(4, 10, 36, 4, "#fff7ea").rect(3, 6, 38, 4, "#ffffff").rect(8, 4, 26, 3, "#ffffff")
    for (let x = 6; x < 39; x += 4) art.rect(x, 11, 2, 2, x % 8 ? "#ffd94a" : "#ef5b6e")
    art.rect(8, 18, 16, 33, "#33323f")
    for (let x = 8; x < 24; x += 4) art.rect(x, 18, 3, 23, "#d9483f").rect(x + 3, 18, 1, 23, "#a8322f")
    art.rect(12, 44, 8, 2, "#8a5c3c").rect(15, 46, 2, 5, "#6d452c")
    art.rect(27, 18, 9, 28, "#ffffff")
    for (const [index, sky] of ["#a9d2e6", "#ffd98a", "#f6b7c6"].entries()) art.rect(28, 19 + index * 9, 7, 7, sky).rect(30, 21 + index * 9, 3, 3, index % 2 ? "#b97a4b" : "#fdfaf3").rect(29, 24 + index * 9, 5, 2, index % 2 ? "#e5574f" : "#4d8fc4")
    return art.outline(OUTLINE).canvas
}

export function carrierPigeon(): HTMLCanvasElement {
    const art = new Painter(30, 42)
    art.rect(13, 20, 4, 20, "#8a5c3c").rect(13, 20, 1, 20, "#6d452c").rect(5, 19, 20, 3, "#a87550")
    art.ellipse(14, 13, 7, 5, "#aab4c4").ellipse(11, 14, 5, 3, "#8893a8").rect(3, 12, 6, 3, "#6f7a90").ellipse(20, 7, 4, 4, "#8fa3b8").rect(18, 10, 5, 2, "#6fb09a").dot(21, 6, "#26232e").rect(24, 7, 2, 2, "#f2a33c").rect(12, 18, 1, 2, "#e5574f").rect(16, 18, 1, 2, "#e5574f")
    envelope_(art, 17, 24)
    art.line(17, 18, 21, 24, "#e5574f")
    return art.outline(OUTLINE).canvas
}

export function noticeBoard(): HTMLCanvasElement {
    const art = new Painter(44, 42)
    art.rect(6, 24, 3, 16, "#6d452c").rect(35, 24, 3, 16, "#6d452c").rect(3, 4, 38, 25, "#8a5c3c").rect(5, 6, 34, 21, "#d9ae78")
    picture(art, 8, 8)
    picture(art, 19, 7, "#ffd98a", "#e58a5a")
    picture(art, 29, 9, "#f6b7c6", "#8fa3b8")
    picture(art, 14, 17, "#a9d2e6", "#f4dfae")
    art.rect(26, 20, 9, 5, "#ffe07a")
    for (const [x, y] of [[11, 7], [22, 6], [32, 8], [17, 16], [30, 19]]) art.rect(x, y, 2, 2, "#ef5b6e")
    art.rect(2, 2, 40, 3, "#5a9184")
    return art.outline(OUTLINE).canvas
}

export function familyLetterbox(): HTMLCanvasElement {
    const art = new Painter(26, 36)
    art.rect(11, 20, 4, 14, "#ffffff").rect(14, 20, 1, 14, "#d5dadb").rect(5, 10, 16, 12, "#5a9184").rect(5, 20, 16, 2, "#457368").roof(3, 3, 20, 6, 8, "#c9674a", "#b5563f")
    art.rect(8, 12, 10, 2, "#33504a").rect(11, 17, 2, 2, "#ef5b6e").rect(14, 17, 2, 2, "#ef5b6e").rect(11, 18, 5, 1, "#ef5b6e").rect(12, 19, 3, 1, "#ef5b6e").rect(9, 9, 8, 4, "#ffffff")
    for (const x of [6, 17]) art.rect(x, 31, 3, 3, "#ef7d8d").rect(x + 1, 32, 1, 1, "#ffe07a")
    return art.outline(OUTLINE).canvas
}

export function memoryTrunk(): HTMLCanvasElement {
    const art = new Painter(42, 38)
    art.rect(5, 6, 32, 11, "#a8643c").rect(7, 8, 28, 9, "#6b3f33").rect(5, 6, 32, 2, "#d9a441")
    picture(art, 9, 9)
    picture(art, 18, 7, "#f6b7c6", "#80c063")
    picture(art, 27, 10, "#ffd98a", "#5aa0c8")
    art.rect(4, 18, 34, 17, "#b97a4b").rect(4, 18, 34, 2, "#d9a441").rect(4, 33, 34, 2, "#8a4f2e").rect(9, 18, 3, 17, "#8a4f2e").rect(30, 18, 3, 17, "#8a4f2e").rect(18, 18, 6, 6, "#ffd94a").rect(20, 20, 2, 3, "#7a4a1f")
    return art.outline(OUTLINE).canvas
}

export function messageInABottle(): HTMLCanvasElement {
    const art = new Painter(34, 28)
    art.ellipse(17, 23, 15, 3, "#e0c287")
    for (let step = 0; step < 17; step++) art.ellipse(8 + step, 20 - step * 0.42, 1, 5, "#8fd0b0")
    art.line(26, 13, 30, 11, "#8fd0b0", 4).rect(30, 9, 3, 5, "#b97a4b").line(9, 17, 22, 12, "#d3f2e2")
    art.line(11, 20, 21, 16, "#fff3d4", 4).rect(15, 17, 2, 5, "#ef5b6e")
    return art.outline("#3d7a66").canvas
}

export function postcardRack(): HTMLCanvasElement {
    const art = new Painter(34, 48)
    art.rect(16, 8, 2, 34, "#6b7280").rect(9, 42, 16, 3, "#4c5160").rect(4, 8, 26, 2, "#6b7280").rect(4, 20, 26, 1, "#6b7280").rect(4, 32, 26, 1, "#6b7280")
    const skies = ["#a9d2e6", "#ffd98a", "#8fe0dc", "#f6b7c6", "#a9d2e6", "#ffd94a"]
    skies.forEach((sky, index) => picture(art, index % 2 ? 19 : 6, 10 + Math.floor(index / 2) * 11, sky, index % 3 ? "#f4a65b" : "#3aa3c2"))
    art.rect(6, 2, 22, 5, "#ffd94a").rect(9, 4, 16, 1, "#9a6a1c")
    return art.outline(OUTLINE).canvas
}

/** The things to do together: a list with two boxes ticked and one waiting. */
export function wishBoard(): HTMLCanvasElement {
    const art = new Painter(28, 38)
    art.rect(6, 28, 3, 8, "#6d452c").rect(19, 28, 3, 8, "#6d452c").rect(3, 5, 22, 25, "#a87550").rect(5, 7, 18, 21, "#fff7ea").rect(10, 3, 8, 4, "#d9a441")
    for (const [index, color] of ["#5fa850", "#5fa850", "#d9ae78"].entries()) {
        const y = 10 + index * 6
        art.rect(7, y, 4, 4, color).rect(13, y + 1, index === 1 ? 6 : 8, 1, "#8a6a5c")
        if (index === 2) art.rect(8, y + 1, 2, 2, "#fff7ea")
    }
    art.rect(18, 23, 2, 2, "#ef5b6e").rect(21, 23, 2, 2, "#ef5b6e").rect(18, 24, 5, 1, "#ef5b6e").rect(19, 25, 3, 1, "#ef5b6e").rect(20, 26, 1, 1, "#ef5b6e")
    return art.outline(OUTLINE).canvas
}
