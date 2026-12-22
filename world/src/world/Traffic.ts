import type Phaser from "phaser"
import { seededRandom } from "./art/painter"
import { EAST_COAST, RAILWAY_X, TUNNEL_Y, WEST_COAST, WORLD_WIDTH, saintLaurentY } from "./geography"
import { ABOVE_EVERYTHING } from "./layers"
import { crossingProgress, poseOnRoute } from "./motion"
import { seineLane } from "./residents"

type Sprite = Phaser.GameObjects.Image

/** Boats, train, plane, ice floes, gulls and beluga. */
export class Traffic {
    private readonly cargo: Sprite
    private readonly train: Sprite
    private readonly airplane: Sprite
    private readonly boats: Sprite[]
    private readonly sailboats: Sprite[]
    private readonly beluga: Sprite
    private readonly gulls: Sprite[]
    private readonly floes: { sprite: Sprite; phase: number; lane: number }[]

    constructor(
        scene: Phaser.Scene,
        private readonly isChristmas: boolean
    ) {
        this.cargo = scene.add.image(0, 0, "cargo").setOrigin(0.5, 1)
        this.train = scene.add.image(RAILWAY_X, 0, "train").setDepth(900)
        this.airplane = scene.add.image(0, 0, "airplane").setDepth(ABOVE_EVERYTHING - 10)
        this.boats = [0, 1].map(() => scene.add.image(0, 0, "rowingBoat").setOrigin(0.5, 1))
        this.sailboats = [0, 1].map((index) => scene.add.image(0, 0, `sailboat${index}`).setOrigin(0.5, 1))
        this.beluga = scene.add.image(0, 0, "beluga").setDepth(-700)
        this.gulls = Array.from({ length: 5 }, () => scene.add.image(0, 0, "gullUp").setDepth(ABOVE_EVERYTHING - 20))
        const random = seededRandom(31)
        this.floes = Array.from({ length: 13 }, (_, index) => ({
            sprite: scene.add.image(0, 0, index % 3 ? "floe1" : "floe0").setDepth(-800),
            phase: random() * 420,
            lane: (random() < 0.5 ? -1 : 1) * (34 + random() * 14),
        }))
    }

    update(seconds: number): void {
        const swell = (offset: number) => Math.round(Math.sin(seconds * 1.6 + offset))

        const sailing = crossingProgress(seconds, { every: 150, lasts: 110 })
        this.cargo.setVisible(sailing !== null)
        if (sailing !== null) {
            const x = -70 + sailing * (EAST_COAST - 10)
            const y = saintLaurentY(Math.min(x, WEST_COAST)) + (x < 470 ? 58 : 58 - Math.min(40, (x - 470) / 4))
            this.cargo.setPosition(Math.round(x), Math.round(y) + swell(0)).setDepth(y).setAlpha(Math.min(1, (1 - sailing) * 12))
        }

        this.boats.forEach((boat, index) => {
            const side = index === 0 ? -1 : 1
            const pose = poseOnRoute([{ x: 1010, y: 0 }, { x: index ? 1250 : 1540, y: 0 }], seconds, { speed: 13, pause: 4, phase: index * 37 })
            const y = seineLane(pose.x, side) + 8
            boat.setPosition(Math.round(pose.x), Math.round(y) + swell(index)).setDepth(y).setFlipX(pose.facing === -1)
        })

        const riding = crossingProgress(seconds, { every: 46, lasts: 13 })
        const isNorthbound = Math.floor(seconds / 46) % 2 === 0
        this.train.setVisible(riding !== null)
        if (riding !== null) {
            const progress = isNorthbound ? 1 - riding : riding
            const y = Math.round(-70 + progress * (TUNNEL_Y + 140))
            this.train.y = y
            this.train.setCrop(0, 0, this.train.width, Math.max(0, TUNNEL_Y - (y - this.train.height / 2)))
        }

        const flying = crossingProgress(seconds, { every: 95, lasts: 34, phase: 20 })
        const flight = Math.floor((seconds + 20) / 95)
        const isEastbound = flight % 2 === 0
        this.airplane.setTexture(this.isChristmas && flight % 3 !== 0 ? "sleigh" : "airplane")
        this.airplane.setVisible(flying !== null).setFlipX(!isEastbound)
        if (flying !== null) {
            const progress = isEastbound ? flying : 1 - flying
            this.airplane.setPosition(Math.round(-50 + progress * (WORLD_WIDTH + 100)), Math.round(330 - Math.sin(progress * Math.PI) * 120))
        }

        for (const { sprite, phase, lane } of this.floes) {
            const progress = ((seconds + phase) % 420) / 420
            const x = progress * (WEST_COAST + 120)
            sprite.setPosition(Math.round(x), Math.round(saintLaurentY(x) + lane) + swell(phase))
            sprite.setAlpha(Math.min(1, progress * 14, (1 - progress) * 5))
        }

        this.gulls.forEach((gull, index) => {
            const angle = seconds / (5 + index) + index * 2
            gull.setPosition(
                Math.round(790 + index * 9 + Math.cos(angle) * (52 + index * 9)),
                Math.round(430 + index * 62 + Math.sin(angle) * 26)
            )
            gull.setTexture(Math.floor(seconds * 3 + index) % 2 ? "gullUp" : "gullDown")
        })

        this.sailboats.forEach((boat, index) => {
            const pose = poseOnRoute([{ x: 1130, y: 0 }, { x: 1700, y: 0 }], seconds, { speed: 9 + index * 3, pause: 6, phase: index * 60 })
            const y = 1184 + index * 26
            boat.setPosition(Math.round(pose.x), y + swell(index * 2)).setDepth(y).setFlipX(pose.facing === -1)
        })

        const breathing = crossingProgress(seconds, { every: 17, lasts: 9 })
        this.beluga.setVisible(breathing !== null)
        if (breathing !== null) {
            const spot = Math.floor(seconds / 17) % 3
            const emerged = Math.sin(breathing * Math.PI)
            this.beluga.setPosition(Math.round(778 + spot * 16 + breathing * 26), Math.round([505, 590, 790][spot] + 5 - emerged * 5))
            this.beluga.setAlpha(Math.min(1, emerged * 2)).setFlipX(true)
        }
    }
}
