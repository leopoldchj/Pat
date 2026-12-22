import { Painter } from "./painter"

const OUTLINE = "#33323f"

export function rowingBoat(): HTMLCanvasElement {
    const boat = new Painter(48, 30)
    boat.rect(5, 17, 38, 4, "#a8643c").rect(8, 21, 32, 3, "#8a4f2e").rect(4, 16, 40, 2, "#e6b07a").rect(12, 24, 24, 1, "#6f3d23")
    // Two boaters with their straw hats
    for (const [x, shirt] of [[14, "#ffffff"], [28, "#355c86"]] as const) {
        boat.rect(x, 9, 6, 8, shirt).rect(x + 1, 4, 4, 5, "#f6cfae").rect(x - 1, 3, 8, 1, "#f2d27a").rect(x + 1, 1, 4, 2, "#f2d27a").rect(x + 1, 2, 4, 1, "#355c86")
        if (shirt === "#ffffff") boat.rect(x, 11, 6, 1, "#5aa0c8").rect(x, 14, 6, 1, "#5aa0c8")
    }
    boat.line(20, 13, 30, 25, "#c8945f").rect(29, 24, 4, 2, "#e0b27e")
    return boat.outline(OUTLINE).canvas
}

export function cargoShip(): HTMLCanvasElement {
    const ship = new Painter(112, 46)
    for (let row = 0; row < 14; row++) ship.rect(4 + row * 0.7, 28 + row, 104 - row * 1.5, 1, row > 9 ? "#8f2f33" : "#2f5378")
    ship.rect(4, 27, 104, 2, "#f2f4f7")
    const colors = ["#e5574f", "#f7c948", "#4d8fc4", "#6fbf73", "#ef9fae"]
    for (let column = 0; column < 7; column++) {
        for (let level = 0; level < 2; level++) {
            const x = 28 + column * 11
            const y = 20 - level * 7
            if (level === 1 && column % 3 === 2) continue
            ship.rect(x, y, 10, 7, colors[(column * 2 + level) % 5])
            for (let rib = 2; rib < 9; rib += 2) ship.rect(x + rib, y + 1, 1, 5, "#00000022")
            if (level === 1 || column % 3 === 2) ship.rect(x, y, 10, 1, "#ffffff")
        }
    }
    ship.rect(8, 9, 16, 18, "#f7f7f4").rect(8, 8, 16, 1, "#ffffff").rect(10, 12, 12, 3, "#35516b").rect(10, 19, 3, 3, "#35516b").rect(16, 19, 3, 3, "#35516b").rect(13, 2, 6, 6, "#d9483f").rect(13, 4, 6, 1, "#ffffff")
    return ship.outline(OUTLINE).canvas
}

/** RER A seen from above, as it crosses the Seine at Chatou. */
export function suburbanTrain(): HTMLCanvasElement {
    const train = new Painter(18, 118)
    for (let car = 0; car < 3; car++) {
        const y = 2 + car * 39
        train.rect(2, y, 14, 36, "#f4f6f8").rect(2, y, 2, 36, "#d9483f").rect(14, y, 2, 36, "#3b6fb0")
        train.rect(6, y + 5, 6, 10, "#cdd6df").rect(6, y + 21, 6, 10, "#cdd6df").rect(7, y + 7, 4, 1, "#9aa7b4").rect(7, y + 10, 4, 1, "#9aa7b4").rect(7, y + 23, 4, 1, "#9aa7b4").rect(7, y + 26, 4, 1, "#9aa7b4")
        if (car < 2) train.rect(6, y + 36, 6, 3, "#4a4f5c")
    }
    train.rect(4, 2, 10, 3, "#35516b").rect(4, 113, 10, 3, "#35516b")
    return train.outline(OUTLINE).canvas
}

export function airplane(): HTMLCanvasElement {
    const plane = new Painter(64, 34)
    plane.rect(10, 13, 42, 9, "#ffffff").ellipse(52, 17, 8, 4.5, "#ffffff").rect(10, 19, 44, 3, "#dfe6ee").rect(52, 14, 5, 2, "#35516b")
    for (let row = 0; row < 11; row++) plane.rect(5 + row * 0.7, 3 + row, 7, 1, "#ef5b6e")
    for (let x = 18; x < 48; x += 4) plane.rect(x, 15, 2, 2, "#5aa0c8")
    for (let row = 0; row < 11; row++) plane.rect(30 - row * 1.1, 20 + row, 13 - row * 0.4, 1, row < 3 ? "#cfd9e4" : "#b9c6d4")
    plane.rect(16, 18, 34, 1, "#ef5b6e")
    return plane.outline("#5c6f86").canvas
}
