import { useEffect, useRef } from "react"
import { santaSleigh, christmasTree } from "../world/art/christmas"
import { cloud, poplar, roundTree, snowyPine } from "../world/art/nature"
import { Painter, seededRandom } from "../world/art/painter"
import { rowingBoat } from "../world/art/vehicles"
import { worldClock } from "../world/clock"
import { CHATOU } from "../world/geography"
import { darknessAt, goldenGlowAt, skyTint, sunAltitude } from "../world/daylight"

const SCALE = 3
const FRAMES_PER_SECOND = 12

/** Everything that does not move, drawn once per window size. */
function paintLandscape(width: number, height: number, isChristmas: boolean) {
    const random = seededRandom(12)
    const land = new Painter(width, height)
    const horizon = Math.round(height * 0.6)
    const layers = [
        { base: horizon - 26, size: 15, length: 47, color: "#a9d6c0", edge: "#c3e6d2" },
        { base: horizon - 10, size: 11, length: 34, color: "#86c48c", edge: "#a5d9a2" },
    ]
    for (const { base, size, length, color, edge } of layers) {
        for (let x = 0; x < width; x++) {
            const y = base + Math.sin(x / length) * size + Math.sin(x / (length / 2.7) + 2) * size * 0.3
            land.rect(x, y, 1, height - y, isChristmas ? "#dfeaf6" : color).rect(x, y, 1, 2, isChristmas ? "#ffffff" : edge)
        }
    }
    land.rect(0, horizon, width, 34, "#6cbbdd").rect(0, horizon, width, 2, "#e8f8fc")
    for (let index = 0; index < width / 5; index++) land.rect(random() * width, horizon + 5 + random() * 26, 4 + random() * 8, 1, "#8fd3e8")
    for (let x = 0; x < width; x++) {
        const y = horizon + 31 + Math.sin(x / 23) * 3 + Math.sin(x / 8) * 1.2
        land.rect(x, y, 1, height - y, isChristmas ? "#eff5fc" : "#8cc665").rect(x, y, 1, 3, isChristmas ? "#ffffff" : "#a5d879").rect(x, y - 2, 1, 2, "#e8f8fc")
    }
    for (let index = 0; index < (width * height) / 700; index++) {
        const x = random() * width
        const y = horizon + 42 + random() * (height - horizon)
        if (isChristmas) land.rect(x, y, 4, 1, "#d3e0ef")
        else if (random() < 0.4) land.rect(x - 1, y, 3, 1, "#ffffff").rect(x, y - 1, 1, 3, "#ffffff").dot(x, y, "#f7c948")
        else land.rect(x, y, 1, 2, "#6cab50").rect(x + 2, y - 1, 1, 3, "#6cab50")
    }
    const trees = isChristmas ? [snowyPine(), snowyPine()] : [roundTree(3), roundTree(8, true), poplar()]
    for (let x = -8, index = 0; x < width; x += 24 + random() * 26, index++) {
        // The middle is where the form stands
        if (Math.abs(x + 16 - width / 2) < 74) continue
        const tree = trees[index % trees.length]
        land.stamp(tree, x, horizon + 44 + random() * 30 - tree.height + 10)
    }
    return { image: land.canvas, horizon }
}

export function LoginScenery({ isChristmas }: { isChristmas: boolean }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current!
        const context = canvas.getContext("2d")!
        const clouds = [cloud(1), cloud(2), cloud(3)]
        const boat = rowingBoat()
        const sleigh = santaSleigh()
        const trees = [christmasTree(false), christmasTree(true)]
        const random = seededRandom(3)
        const flakes = Array.from({ length: 130 }, () => ({ x: random(), y: random(), speed: 9 + random() * 14 }))
        const stars = Array.from({ length: 70 }, () => ({ x: random(), y: random() * 0.5, blink: random() * 6 }))
        let landscape = paintLandscape(1, 1, isChristmas)

        const draw = () => {
            const { width, height } = canvas
            const now = worldClock()
            const seconds = now.getTime() / 1000
            const sun = sunAltitude(now, CHATOU.coordinates)
            const darkness = darknessAt(sun)
            const { horizon, image } = landscape

            const sky = ["#8fd0ee", "#a5daf1", "#bfe6f4", "#dbf1f6"]
            const isGolden = goldenGlowAt(sun) > 0.3
            sky.forEach((color, band) => {
                context.fillStyle = isGolden && band > 1 ? ["#ffd9b8", "#ffc3a1"][band - 2] : color
                context.fillRect(0, Math.floor((horizon / 4) * band), width, horizon)
            })
            clouds.forEach((image, index) => {
                const x = ((seconds * (2 + index) + index * width * 0.4) % (width + 140)) - 130
                context.drawImage(image, Math.round(x), Math.round(height * (0.04 + index * 0.11)))
            })
            context.drawImage(image, 0, 0)
            const boatX = ((seconds * 7) % (width + 60)) - 50
            context.drawImage(boat, Math.round(boatX), horizon + Math.round(Math.sin(seconds * 1.6)) - 3)
            if (isChristmas) {
                context.drawImage(trees[Math.floor(seconds * 1.4) % 2], Math.round(width / 2 + Math.min(86, width / 2 - 50)), horizon - 6)
            }

            const [red, green, blue] = skyTint(sun)
            context.globalCompositeOperation = "multiply"
            context.fillStyle = `rgb(${red},${green},${blue})`
            context.fillRect(0, 0, width, height)
            context.globalCompositeOperation = "source-over"

            if (darkness > 0.4) {
                context.fillStyle = "#fff6c2"
                for (const star of stars) if (Math.sin(seconds + star.blink) > -0.6) context.fillRect(Math.floor(star.x * width), Math.floor(star.y * height), 1, 1)
            }
            if (isChristmas) {
                const flight = (seconds * 22) % (width * 2.4)
                if (flight < width + 110) context.drawImage(sleigh, Math.round(flight - 108), Math.round(height * 0.12 + Math.sin(seconds * 1.3) * 4))
                context.fillStyle = "#ffffff"
                for (const flake of flakes) {
                    const y = (flake.y * height + seconds * flake.speed) % height
                    context.fillRect(Math.floor(flake.x * width + Math.sin(seconds + flake.y * 9) * 3), Math.floor(y), 1, 1)
                }
            }
        }

        const resize = () => {
            canvas.width = Math.ceil(window.innerWidth / SCALE)
            canvas.height = Math.ceil(window.innerHeight / SCALE)
            landscape = paintLandscape(canvas.width, canvas.height, isChristmas)
            draw()
        }
        resize()
        window.addEventListener("resize", resize)
        const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        const timer = isStill ? undefined : window.setInterval(draw, 1000 / FRAMES_PER_SECOND)
        return () => {
            window.removeEventListener("resize", resize)
            window.clearInterval(timer)
        }
    }, [isChristmas])

    return <canvas ref={canvasRef} className="login-scenery" aria-hidden="true" />
}
