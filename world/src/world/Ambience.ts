import type Phaser from "phaser"
import { seededRandom } from "./art/painter"
import { landDistance } from "./art/terrain"
import { EAST_COAST, PLACES, WORLD_HEIGHT, WORLD_WIDTH } from "./geography"
import type { Point } from "./motion"

const ABOVE_NIGHT = 100_004
const BELOW_NIGHT = 99_000

interface Drifter {
    sprite: Phaser.GameObjects.Image
    home: Point
    phase: number
}

/** Small details nobody asks for: petals, butterflies, fireflies, glints on the water. */
export class Ambience {
    private readonly butterflies: Drifter[]
    private readonly fireflies: Drifter[]
    private readonly petals: Drifter[]
    private readonly glints: Drifter[]

    constructor(scene: Phaser.Scene, blossoms: Point[]) {
        const random = seededRandom(1207)
        const drifter = (texture: string, home: Point, depth: number): Drifter => ({
            sprite: scene.add.image(home.x, home.y, texture).setDepth(depth),
            home,
            phase: random() * 100,
        })
        const pickPoints = (count: number, isSuitable: (point: Point) => boolean, fromX = 0): Point[] => {
            const points: Point[] = []
            while (points.length < count) {
                const point = { x: Math.round(fromX + random() * (WORLD_WIDTH - fromX)), y: Math.round(random() * WORLD_HEIGHT) }
                if (isSuitable(point)) points.push(point)
            }
            return points
        }
        // Around the towns, where we actually look
        const isMeadow = ({ x, y }: Point) =>
            landDistance(x, y) > 14 && y < 1080 && PLACES.some(({ center }) => Math.hypot(x - center.x, y - center.y) < 165)

        const wings = [0xffffff, 0xffe07a, 0xf7b0c4, 0xa9d2f6]
        this.butterflies = pickPoints(14, isMeadow, EAST_COAST).map((home, index) => {
            const butterfly = drifter("butterfly0", home, BELOW_NIGHT)
            butterfly.sprite.setTint(wings[index % wings.length])
            return butterfly
        })
        this.fireflies = pickPoints(34, isMeadow, EAST_COAST).map((home) => drifter("firefly", home, ABOVE_NIGHT))
        this.petals = blossoms.flatMap(({ x, y }) => [0, 1].map(() => drifter("petal", { x: x + (random() - 0.5) * 20, y: y - 26 }, y + 1)))
        this.glints = pickPoints(46, ({ x, y }) => landDistance(x, y) < -14).map((home) => drifter("glint", home, -750))
    }

    update(seconds: number, darknessInFrance: number): void {
        for (const { sprite, home, phase } of this.butterflies) {
            const time = seconds * 0.5 + phase
            sprite.setPosition(Math.round(home.x + Math.sin(time) * 26 + Math.sin(time * 2.7) * 7), Math.round(home.y + Math.cos(time * 0.8) * 15 + Math.sin(time * 5) * 3))
            sprite.setTexture(Math.floor(seconds * 7 + phase) % 2 ? "butterfly0" : "butterfly1").setAlpha(1 - darknessInFrance)
        }
        for (const { sprite, home, phase } of this.fireflies) {
            const time = seconds * 0.35 + phase
            sprite.setPosition(Math.round(home.x + Math.sin(time) * 14), Math.round(home.y + Math.sin(time * 1.7) * 9))
            sprite.setAlpha(darknessInFrance * Math.max(0, Math.sin(seconds * 1.3 + phase)))
        }
        for (const { sprite, home, phase } of this.petals) {
            const fall = ((seconds + phase) / 9) % 1
            sprite.setPosition(Math.round(home.x + fall * 16 + Math.sin(fall * 14) * 4), Math.round(home.y + fall * 30))
            sprite.setAlpha(Math.min(1, fall * 8, (1 - fall) * 4))
        }
        for (const { sprite, phase } of this.glints) sprite.setAlpha(Math.max(0, Math.sin(seconds * 0.9 + phase) - 0.55) * 1.8)
    }
}
