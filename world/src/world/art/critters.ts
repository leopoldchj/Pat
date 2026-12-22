import { fromLeftHalf, fromRows, type Palette } from "./painter"

export interface CritterArt {
    awake: HTMLCanvasElement
    /** Eyes closed: used to blink and to sleep */
    asleep: HTMLCanvasElement
}

function critter(rows: string[], palette: Palette, outline: string, closedEye: string): CritterArt {
    return {
        awake: fromLeftHalf(rows, palette, outline),
        asleep: fromLeftHalf(rows, { ...palette, K: closedEye, L: closedEye }, outline),
    }
}

const BEAR_ROWS = [
    ".bbb....",
    "bbebbbbb",
    "bebbbhhh",
    ".bbbhhhh",
    ".bbbbbbb",
    ".bbbLbbb",
    ".bbbKbmm",
    ".bccbmmn",
    ".bbbbmmn",
    "..bbbbmm",
    "...sssss",
    "..bsssss",
    ".bbbbttt",
    "bbbbtttt",
    "bb.bbttt",
    "...bbbtt",
    "..ppbbbb",
    ".pppp.bb",
    "..pp....",
]

const LAMB_ROWS = [
    "....wwww",
    "..wwwhww",
    "..whwwww",
    ".awwwwwf",
    "aawwffff",
    "aapfffff",
    "aapffLff",
    "aapffKff",
    ".a.cffff",
    "....ffnn",
    "...wwffn",
    "..wwwwww",
    ".wwhwwww",
    "wwwwwwhw",
    "ww.wwwww",
    "...whwww",
    "..ggwwww",
    ".gggg.ww",
    "..gg....",
]

const RACCOON_ROWS = [
    ".gg.....",
    ".gegg...",
    ".gggghhh",
    ".ggghhhd",
    ".gwwwwgd",
    ".wdddLdg",
    ".wdddKdw",
    "..wwwwwn",
    "...gwwww",
    "...ggggg",
    "..gggttt",
    ".ggggttt",
    ".dg.gttt",
    "....gggg",
    "...ddd.g",
    "...dd...",
]

const bear = (body: string, light: string, inner: string, belly: string, scarf: string, outline: string) =>
    critter(
        BEAR_ROWS,
        { b: body, h: light, e: inner, m: belly, t: belly, p: belly, n: "#4a2c22", c: "#f0a08a", K: "#2c1a16", L: "#2c1a16", s: scarf },
        outline,
        outline
    )

export const brownBear = () => bear("#b97a4b", "#cd9160", "#e9b48c", "#f3d9b4", "#e5574f", "#5f3823")
export const creamBear = () => bear("#f1dfc0", "#fbf0d9", "#e6bfa0", "#fffaf0", "#4d8fc4", "#8d6a4c")

export const whiteLamb = () =>
    critter(
        LAMB_ROWS,
        { w: "#fdfaf3", h: "#ebe4d8", f: "#f7e4cf", a: "#f3dcc6", p: "#eebfae", c: "#f5b3a6", n: "#d98a80", g: "#d9c7b2", K: "#33231f", L: "#33231f" },
        "#8f7a70",
        "#a98f80"
    )

export const raccoon = () =>
    critter(
        RACCOON_ROWS,
        { g: "#8d929c", h: "#a5abb5", d: "#3f424b", w: "#f1f1ee", e: "#e2b3a5", t: "#c9ccd1", n: "#1f1d22", K: "#ffffff", L: "#17161a" },
        "#2f3038",
        "#3f424b"
    )

const STAG_ROWS = [
    "a..a....",
    "aa.a....",
    ".aaa....",
    "...abbbb",
    ".ebbbbhh",
    "..ebbbbb",
    "...bbLbb",
    "...bbKbb",
    "...cbbmm",
    "....bmmn",
    "....bbmm",
    "...bbbbb",
    "..bbbbtt",
    "..bbbttt",
    "..bbbttt",
    "..bb.btt",
    "..bb..bb",
    "..kk..kk",
]

const OX_ROWS = [
    "a.......",
    "aa......",
    ".aawwwww",
    "..awwwhh",
    ".eewwwww",
    "eeewwLww",
    "...wwKww",
    "...cwwww",
    "....mmmm",
    "....mnmm",
    "....mmmm",
    "..wwwwww",
    ".wwwwwtt",
    ".wwwwttt",
    ".wwwwttt",
    "..ww.wtt",
    "..ww..ww",
    "..kk..kk",
]

const LEMON_ROWS = [
    "......gg",
    "......gg",
    ".....yyy",
    "...yyyyy",
    "..yhyyyy",
    ".yhhyyyy",
    ".yhyyyyy",
    ".yyyyLyy",
    ".yyyyKyy",
    ".yycyyym",
    "..yyyyyy",
    "..yyyyys",
    "...yyyss",
    "....ysss",
    "....ll..",
    "....ll..",
    "...kkk..",
]

export const stag = () =>
    critter(STAG_ROWS, { a: "#8a5c3c", b: "#c58a58", h: "#d9a273", e: "#e9b48c", m: "#f3dfc5", t: "#f3dfc5", n: "#3a2622", c: "#f0a08a", k: "#5f3f2c", K: "#2c1a16", L: "#2c1a16" }, "#5f3823", "#8a5c3c")

/** Laon cathedral has oxen in its towers, in memory of those that carried the stones. */
export const ox = () =>
    critter(OX_ROWS, { a: "#e8dcc4", w: "#fbf3e6", h: "#ffffff", e: "#e8c3ae", m: "#efb9a8", t: "#fffaf0", n: "#a4635a", c: "#f5b3a6", k: "#6b5648", K: "#33231f", L: "#33231f" }, "#76584a", "#a98f80")

export const lemon = () =>
    critter(LEMON_ROWS, { g: "#5fa84f", y: "#ffd94a", h: "#fff0a3", s: "#f0bd2f", c: "#f79a6b", m: "#7a4a1f", l: "#7a4a1f", k: "#7a4a1f", K: "#3a2622", L: "#3a2622" }, "#9a6a1c", "#b98524")

const PERSON_ROWS = [
    "....qq",
    "..tttt",
    ".ttttt",
    ".ttttt",
    ".uuuuu",
    ".hhfff",
    ".hffff",
    ".hfKff",
    ".hcfff",
    ".h.fff",
    "..ssss",
    ".jjsss",
    "jjjjjj",
    "jjjjjj",
    "fjjjjj",
    "..jjjj",
    "..ppp.",
    "..ppp.",
    "..kkk.",
]

/** Stand-ins until we know what the two of us should look like. */
export const personInTuque = () =>
    critter(
        PERSON_ROWS,
        { q: "#fff4e4", t: "#d9483f", u: "#fff4e4", h: "#5a3a28", f: "#f6cfae", K: "#2c1a16", c: "#f0a08a", s: "#f3b74a", j: "#355c86", p: "#3b3f55", k: "#6b4630" },
        "#3a2622",
        "#a06b54"
    )

export const personInBeret = () =>
    critter(
        [...PERSON_ROWS.slice(0, 9), ".hhfff", ".hssss", "hhjsss", ...PERSON_ROWS.slice(12)],
        { q: "#7a4a8c", t: "#8f5aa3", u: "#7a4a8c", h: "#8a5634", f: "#f8d6b8", K: "#2c1a16", c: "#f29a8c", s: "#fff4e4", j: "#ef9fae", p: "#5d6f9c", k: "#8a4b3b" },
        "#40273a",
        "#b07a62"
    )

export const duck = () =>
    fromRows(
        ["......ggg.", ".....gKgg.", ".....ggggo", "t.....wgg.", "tbbbbbbbb.", ".bbccccbb.", ".bbbbbbb..", "..bbbbb..."],
        { g: "#3f8f5c", K: "#16201a", o: "#f2a33c", w: "#ffffff", b: "#b7a48d", c: "#8c7863", t: "#efe6d8" },
        "#4a3d35"
    )

const squirrelIn = (body: string, light: string, belly: string, outline: string) =>
    fromRows(
        [
            "..ttt.....b..",
            ".tthtt...bbb.",
            ".thhtt..bbbKb",
            ".thtt...bbbbn",
            ".tttt..bbbbb.",
            "..ttt.bbbbww.",
            "...ttbbbbwwab",
            "..tttbbbbwwaa",
            "..ttbbbbbbww.",
            "...bbbbbbbb..",
            "....bb...bb..",
        ],
        { t: body, h: light, b: body, w: belly, K: "#1a1518", n: "#2c1a16", a: "#b8793f" },
        outline
    )

export const graySquirrel = () => squirrelIn("#a39a96", "#c9c2be", "#f4efe9", "#4f4745")
/** Black squirrels are a Montréal classic. */
export const blackSquirrel = () => squirrelIn("#4b454d", "#6c6570", "#8a828c", "#242027")

export const butterfly = () => [
    fromRows(["w...w", "ww.ww", ".wkw.", "ww.ww"], { w: "#ffffff", k: "#4a2f2c" }, "#6b5a5a"),
    fromRows([".w.w.", ".w.w.", "..k..", ".w.w."], { w: "#ffffff", k: "#4a2f2c" }, "#6b5a5a"),
]

export const seagull = () => ({
    up: fromRows(["w.......w", "ww.....ww", ".gww.wwg.", "...www...", "....w...."], { w: "#ffffff", g: "#c3cedb" }, "#7d90a5"),
    down: fromRows(["....w....", "...www...", ".wwwwwww.", "wwg...gww", "w.......w"], { w: "#ffffff", g: "#c3cedb" }, "#7d90a5"),
})

export const heart = () =>
    fromRows([".rr.rr.", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], { r: "#ef5b6e", w: "#ffd5da" }, "#8e2b42")

export const sleepLetter = () =>
    fromRows(["zzzz", "..z.", ".z..", "zzzz"], { z: "#ffffff" }, "#5a628c")
