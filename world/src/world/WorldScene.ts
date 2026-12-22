import Phaser from "phaser"
import { Ambience } from "./Ambience"
import { CameraControls } from "./CameraControls"
import { Companions, type Companion } from "./Companions"
import { EAST_COAST, PLACES, RAILWAY_X, TUNNEL_Y, WEST_COAST, oiseX, type Place } from "./geography"
import { Interactions } from "./Interactions"
import { ABOVE_EVERYTHING } from "./layers"
import { RESIDENTS, type Resident } from "./residents"
import { CHRISTMAS_TREES, EASEL, GARLANDS, ITEMS, LANDMARK_LINES, LANDMARKS, scatterPlants } from "./scenery"
import { isChristmasSeason } from "./season"
import { Sky } from "./Sky"
import { strollAt } from "./stroll"
import { registerTextures } from "./textures"
import { Traffic } from "./Traffic"

export type WorldItem = "chat" | "albums" | "wishes"

export interface WorldCallbacks {
    onOpen: (item: WorldItem) => void
    onPlaceChange: (place: Place | null) => void
}

type Sprite = Phaser.GameObjects.Image

interface Actor {
    resident: Resident
    sprite: Sprite
    shadow: Sprite
    joyUntil: number
}

export class WorldScene extends Phaser.Scene {
    private actors: Actor[] = []
    private isChristmas = false
    private ambience!: Ambience
    private traffic!: Traffic
    private sky!: Sky
    private controls!: CameraControls
    private interactions!: Interactions
    private people!: Companions
    private mailbox!: Sprite
    private markers: { sprite: Sprite; opens: WorldItem; baseY: number }[] = []
    private twinkles: { sprite: Sprite; texture: string }[] = []
    private visiblePlace: Place | null | undefined
    private hasUnread = false
    private companions: Companion[] = []

    constructor(
        private readonly callbacks: WorldCallbacks,
        private readonly now: () => Date,
        private readonly terrain: HTMLCanvasElement
    ) {
        super("world")
    }

    create(): void {
        this.isChristmas = isChristmasSeason(this.now())
        registerTextures(this.textures, this.terrain, this.isChristmas)
        // The visit starts with the two of us in sight, and the town around
        const { x: startX, y: startY } = strollAt(this.now().getTime() / 1000)
        this.controls = new CameraControls(this, { x: startX, y: startY - 50 })
        this.interactions = new Interactions(this, this.controls)
        this.add.image(0, 0, "terrain").setOrigin(0).setDepth(-1000)
        this.addRailwayAndFootbridge()
        const plants = scatterPlants()
        for (const { texture, x, y } of plants) this.addStanding(texture, x, y)
        this.ambience = new Ambience(this, plants.filter(({ texture }) => texture === "blossom"))
        for (const { texture, x, y } of LANDMARKS) {
            const sprite = this.addStanding(texture, x, y)
            const line = LANDMARK_LINES[texture]
            if (line) this.interactions.makeTappable(sprite, () => this.interactions.say(sprite, line))
        }
        if (this.isChristmas) this.addChristmas()
        else this.addStanding(EASEL.texture, EASEL.x, EASEL.y)
        this.traffic = new Traffic(this, this.isChristmas)
        this.addResidents()
        this.addItems()
        this.people = new Companions(this, this.interactions, this.now)
        this.people.set(this.companions)
        this.sky = new Sky(this, this.now, this.isChristmas)
        this.addChimneySmoke()
    }

    update(_time: number, delta: number): void {
        const seconds = this.now().getTime() / 1000
        this.moveActors(seconds)
        this.traffic.update(seconds)
        this.sky.update(seconds)
        this.ambience.update(seconds, this.sky.darknessInFrance)
        this.people.update(seconds)
        for (const { sprite, baseY } of this.markers) sprite.y = baseY - 6 + Math.round(Math.sin(seconds * 3) * 2)
        const twinkle = Math.floor(seconds * 1.4) % 2
        for (const { sprite, texture } of this.twinkles) sprite.setTexture(`${texture}${twinkle}`)
        this.controls.update(delta)
        this.reportPlace()
    }

    setUnread(hasUnread: boolean): void {
        this.hasUnread = hasUnread
        this.mailbox?.setTexture(hasUnread ? "mailboxWaiting" : "mailboxQuiet")
        for (const { sprite, opens } of this.markers) sprite.setTexture(opens === "chat" && hasUnread ? "envelope" : "heart")
    }

    setCompanions(companions: Companion[]): void {
        this.companions = companions
        this.people?.set(companions)
    }

    // --- Building the world

    private addStanding(texture: string, x: number, y: number): Sprite {
        return this.add.image(x, y, texture).setOrigin(0.5, 1).setDepth(y)
    }

    private addRailwayAndFootbridge(): void {
        const art = this.add.graphics().setDepth(-900)
        art.fillStyle(0xb5a48f).fillRect(RAILWAY_X - 11, 0, 22, TUNNEL_Y)
        art.fillStyle(0x8a6a50)
        for (let y = 2; y < TUNNEL_Y; y += 7) art.fillRect(RAILWAY_X - 9, y, 18, 3)
        art.fillStyle(0x6b7280).fillRect(RAILWAY_X - 6, 0, 2, TUNNEL_Y).fillRect(RAILWAY_X + 4, 0, 2, TUNNEL_Y)
        // Stone sides where the line crosses the Seine
        art.fillStyle(0xe9dcc6).fillRect(RAILWAY_X - 15, 536, 4, 100).fillRect(RAILWAY_X + 11, 536, 4, 100)
        art.fillStyle(0xb9a88f).fillRect(RAILWAY_X - 15, 632, 4, 8).fillRect(RAILWAY_X + 11, 632, 4, 8)

        // Stone bridge over the Oise, on the road between Compiègne and Laon
        const [bridgeX, bridgeY] = [oiseX(414), 406]
        art.fillStyle(0xe6cd9d).fillRect(bridgeX - 26, bridgeY, 52, 16)
        art.fillStyle(0xf1e2c4).fillRect(bridgeX - 26, bridgeY - 4, 52, 4).fillRect(bridgeX - 26, bridgeY + 16, 52, 8)
        art.fillStyle(0xb79f78).fillRect(bridgeX - 26, bridgeY, 52, 1).fillRect(bridgeX - 26, bridgeY + 23, 52, 1)
        art.fillStyle(0x4c86a8).fillRect(bridgeX - 13, bridgeY + 19, 10, 5).fillRect(bridgeX + 3, bridgeY + 19, 10, 5)

        const [left, top, bottom] = [1289, 640, 712]
        art.fillStyle(0xc8945f).fillRect(left, top, 22, bottom - top)
        art.fillStyle(0xa87550)
        for (let y = top; y < bottom; y += 5) art.fillRect(left, y, 22, 1)
        art.fillStyle(0x6d452c).fillRect(left - 2, top - 2, 2, bottom - top + 6).fillRect(left + 22, top - 2, 2, bottom - top + 6)
        art.fillStyle(0xf7ead6)
        for (let y = top; y <= bottom; y += 14) art.fillRect(left - 3, y - 4, 4, 6).fillRect(left + 21, y - 4, 4, 6)
    }

    private addResidents(): void {
        this.actors = RESIDENTS.map((resident) => {
            const actor: Actor = {
                resident,
                shadow: this.add.image(0, 0, "shadow").setAlpha(resident.texture === "duck" ? 0 : 0.22),
                sprite: this.add.image(0, 0, resident.texture).setOrigin(0.5, 1),
                joyUntil: 0,
            }
            this.interactions.makeTappable(actor.sprite, () => this.greet(actor))
            return actor
        })
    }

    private addItems(): void {
        for (const { texture, x, y, opens } of ITEMS) {
            this.add.image(x, y - 1, "shadow").setAlpha(0.22).setScale(1.5, 1).setDepth(y - 1)
            const sprite = this.addStanding(texture, x, y)
            if (texture === "mailboxQuiet") this.mailbox = sprite
            this.markers.push({
                sprite: this.add.image(x, y, "heart").setDepth(ABOVE_EVERYTHING - 30),
                opens,
                baseY: y - sprite.height,
            })
            this.interactions.makeTappable(sprite, () => {
                this.tweens.add({ targets: sprite, scaleX: 1.12, duration: 90, yoyo: true })
                this.callbacks.onOpen(opens)
            })
        }
        this.setUnread(this.hasUnread)
    }

    private addChristmas(): void {
        for (const { x, y } of CHRISTMAS_TREES) this.twinkles.push({ sprite: this.addStanding("christmasTree0", x, y), texture: "christmasTree" })
        for (const { x, y, width } of GARLANDS) {
            const texture = `garland${width}-`
            // Above the night, so that the bulbs shine
            this.twinkles.push({ sprite: this.add.image(x, y, `${texture}0`).setDepth(ABOVE_EVERYTHING + 2), texture })
        }
    }

    private addChimneySmoke(): void {
        for (const x of [1334, 1390]) {
            this.add
                .particles(x, 494, "puff", {
                    lifespan: 3200,
                    frequency: 900,
                    speedY: { min: -11, max: -7 },
                    speedX: { min: 1, max: 5 },
                    scale: { start: 0.6, end: 1.8 },
                    alpha: { start: 0.65, end: 0 },
                })
                .setDepth(700)
        }
    }

    // --- Life

    private moveActors(seconds: number): void {
        for (const actor of this.actors) {
            const { resident, sprite, shadow } = actor
            const pose = resident.poseAt(seconds)
            const isHappy = this.time.now < actor.joyUntil
            const hopHeight = isHappy ? 7 : pose.moving && !resident.glides ? 3 : 0
            const hop = Math.abs(Math.sin(seconds * (isHappy ? 9 : 6))) * hopHeight
            sprite.setPosition(Math.round(pose.x), Math.round(pose.y - hop)).setDepth(pose.y)
            sprite.setFlipX(pose.facing === -1)
            shadow.setPosition(Math.round(pose.x), Math.round(pose.y - 1)).setDepth(pose.y - 0.5)
            const isBlinking = (seconds + resident.id.length * 1.3) % 4.1 < 0.14
            if (this.textures.exists(`${resident.texture}Asleep`)) sprite.setTexture(isBlinking ? `${resident.texture}Asleep` : resident.texture)
        }
    }

    // --- Interactions

    private greet(actor: Actor): void {
        actor.joyUntil = this.time.now + 1300
        const { lines } = actor.resident
        this.interactions.say(actor.sprite, lines[Math.floor(Math.random() * lines.length)])
        this.interactions.releaseHearts(actor.sprite)
    }

    private reportPlace(): void {
        const { x, y } = this.cameras.main.midPoint
        const closest = PLACES.map((place) => ({
            place,
            distance: Math.hypot(x - place.center.x, y - place.center.y),
        })).sort((first, second) => first.distance - second.distance)[0]
        const place = x > WEST_COAST + 20 && x < EAST_COAST - 20 ? null : closest.place
        if (place === this.visiblePlace) return
        this.visiblePlace = place
        this.callbacks.onPlaceChange(place)
    }
}
