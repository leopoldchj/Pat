import type { Painter } from "./painter"

/** Tiny capitals for shop signs, five pixels high. */
const LETTERS: Record<string, string[]> = {
    A: [".#.", "#.#", "###", "#.#", "#.#"],
    B: ["##.", "#.#", "##.", "#.#", "##."],
    C: [".##", "#..", "#..", "#..", ".##"],
    E: ["###", "#..", "##.", "#..", "###"],
    F: ["###", "#..", "##.", "#..", "#.."],
    G: [".###", "#...", "#.##", "#..#", ".###"],
    H: ["#.#", "#.#", "###", "#.#", "#.#"],
    I: ["#", "#", "#", "#", "#"],
    J: ["..#", "..#", "..#", "#.#", ".#."],
    L: ["#..", "#..", "#..", "#..", "###"],
    M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
    N: ["#..#", "##.#", "#.##", "#..#", "#..#"],
    O: [".#.", "#.#", "#.#", "#.#", ".#."],
    P: ["##.", "#.#", "##.", "#..", "#.."],
    Q: [".##.", "#..#", "#..#", "#.#.", ".#.#"],
    R: ["##.", "#.#", "##.", "#.#", "#.#"],
    S: [".##", "#..", ".#.", "..#", "##."],
    T: ["###", ".#.", ".#.", ".#.", ".#."],
    U: ["#.#", "#.#", "#.#", "#.#", "###"],
    W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
    "-": ["..", "..", "##", "..", ".."],
}

export const letteringWidth = (text: string) => [...text].reduce((width, letter) => width + LETTERS[letter][0].length + 1, -1)

export function writeCentred(art: Painter, text: string, centerX: number, y: number, color: string): Painter {
    let x = Math.round(centerX - letteringWidth(text) / 2)
    for (const letter of text) {
        LETTERS[letter].forEach((row, line) => [...row].forEach((cell, column) => cell === "#" && art.dot(x + column, y + line, color)))
        x += LETTERS[letter][0].length + 1
    }
    return art
}
