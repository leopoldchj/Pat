import Phaser from "phaser"
import { seededRandom } from "./art/painter"
import { darknessAt, skyTint, sunAltitude } from "./daylight"
import { CHATOU, EAST_COAST, MONTREAL, WEST_COAST, WORLD_HEIGHT, WORLD_WIDTH } from "./geography"
import { ABOVE_EVERYTHING } from "./layers"
import { CHRISTMAS_TREES, LIGHTS } from "./scenery"

/** Day, night, street lights and snow. */
export class Sky {
    darknessInFrance = 0
    private readonly night: Phaser.Textures.CanvasTexture
    private readonly lamps: { sprite: Phaser.GameObjects.Image; isWest: boolean }[]
    private readonly snow: Phaser.GameObjects.TileSprite[] = []

    constructor(
        scene: Phaser.Scene,
        private readonly now: () => Date,
        isChristmas: boolean
    ) {
        for (let layer = 0; layer < 3; layer++) {
            const name = `snow${layer}`
            const width = WEST_COAST + 110
            const texture = scene.textures.createCanvas(name, width, 256)!
            const random = seededRandom(400 + layer)
            texture.context.fillStyle = "#ffffff"
            for (let flake = 0; flake < 210; flake++) {
                const x = Math.floor(random() * width)
                const isFadingOut = x > WEST_COAST - 60 && random() < (x - WEST_COAST + 60) / 170
                const size = layer === 2 && random() > 0.5 ? 2 : 1
                if (!isFadingOut) texture.context.fillRect(x, Math.floor(random() * 254), size, size)
            }
            texture.refresh()
            this.snow.push(
                scene.add.tileSprite(0, 0, width, WORLD_HEIGHT, name).setOrigin(0).setDepth(ABOVE_EVERYTHING - 50 + layer).setAlpha(0.85)
            )
        }

        this.night = scene.textures.createCanvas("night", WORLD_WIDTH / 8, 1)!
        scene.add
            .image(0, 0, "night")
            .setOrigin(0)
            .setDisplaySize(WORLD_WIDTH, WORLD_HEIGHT)
            .setDepth(ABOVE_EVERYTHING)
            .setBlendMode(Phaser.BlendModes.MULTIPLY)
        const treeLights = CHRISTMAS_TREES.flatMap(({ x, y }) => [
            { x, y: y - 34, size: 88, color: 0xffd08a },
            { x, y: y - 72, size: 34, color: 0xfff1b8 },
        ])
        this.lamps = [...LIGHTS, ...(isChristmas ? treeLights : [])].map(({ x, y, size, color }) => ({
            sprite: scene.add
                .image(x, y, "glow")
                .setDisplaySize(size, size)
                .setTint(color)
                .setDepth(ABOVE_EVERYTHING + 1)
                .setBlendMode(Phaser.BlendModes.ADD),
            isWest: x < WEST_COAST,
        }))
        this.refreshDaylight()
        scene.time.addEvent({ delay: 20_000, loop: true, callback: () => this.refreshDaylight() })
    }

    update(seconds: number): void {
        for (const [index, layer] of this.snow.entries()) {
            layer.tilePositionY = -Math.floor(seconds * (14 + index * 9)) % 256
        }
    }

    /** Each side of the ocean has its own time of day. */
    private refreshDaylight(): void {
        const date = this.now()
        const westSun = sunAltitude(date, MONTREAL.coordinates)
        const eastSun = sunAltitude(date, CHATOU.coordinates)
        this.darknessInFrance = darknessAt(eastSun)
        const west = skyTint(westSun)
        const east = skyTint(eastSun)
        for (let column = 0; column < this.night.width; column++) {
            const progress = Phaser.Math.Clamp((column * 8 - WEST_COAST) / (EAST_COAST - WEST_COAST), 0, 1)
            const [red, green, blue] = west.map((channel, index) => Math.round(channel + (east[index] - channel) * progress))
            this.night.context.fillStyle = `rgb(${red},${green},${blue})`
            this.night.context.fillRect(column, 0, 1, 1)
        }
        this.night.refresh()
        for (const { sprite, isWest } of this.lamps) sprite.setAlpha(darknessAt(isWest ? westSun : eastSun))
    }
}
