import type Phaser from "phaser"
import { localHour } from "./daylight"
import { CHATOU } from "./geography"
import type { Interactions } from "./Interactions"
import { ABOVE_EVERYTHING } from "./layers"
import { isBedtime, strollAt } from "./stroll"

type Sprite = Phaser.GameObjects.Image

export interface Companion {
    name: string
    isOnline: boolean
}

interface CompanionActor {
    sprite: Sprite
    shadow: Sprite
    onlineDot: Sprite
    seat: { x: number; y: number }
    joyUntil: number
    texture: string
    companion: Companion
    sleep: Sprite[]
}

/** The two of us, walking side by side from town to town. */
export class Companions {
    private readonly actors: CompanionActor[]

    constructor(
        private readonly scene: Phaser.Scene,
        interactions: Interactions,
        private readonly now: () => Date
    ) {
        const seats = [
            { texture: "personInTuque", x: 1236, y: 578 },
            { texture: "personInBeret", x: 1254, y: 577 },
        ]
        this.actors = seats.map(({ texture, x, y }) => {
            const actor: CompanionActor = {
                texture,
                seat: { x, y },
                sprite: scene.add.image(x, y, texture).setOrigin(0.5, 1),
                shadow: scene.add.image(x, y, "shadow").setAlpha(0),
                onlineDot: scene.add.image(x, y, "puff").setTint(0x5fd068).setDepth(ABOVE_EVERYTHING + 3),
                companion: { name: "", isOnline: false },
                sleep: [0, 1].map(() => scene.add.image(x, y, "sleepLetter").setDepth(ABOVE_EVERYTHING - 40)),
                joyUntil: 0,
            }
            interactions.makeTappable(actor.sprite, () => {
                const { name, isOnline } = actor.companion
                if (!name) return
                const isAsleep = this.isAsleep(actor)
                interactions.say(actor.sprite, isAsleep ? `${name} dort…` : isOnline ? `${name} est là !` : `${name} se balade`)
                if (isAsleep) return
                actor.joyUntil = scene.time.now + 1300
                interactions.releaseHearts(actor.sprite)
            })
            return actor
        })
    }

    set(companions: Companion[]): void {
        companions.forEach((companion, index) => {
            this.actors[index].companion = companion
        })
    }

    update(seconds: number): void {
        const stroll = strollAt(seconds)
        this.actors.forEach((actor, index) => {
            const { sprite, shadow, onlineDot, texture, seat, sleep } = actor
            const isAsleep = this.isAsleep(actor)
            const isBlinking = (seconds + index * 1.9) % 3.7 < 0.14
            sprite.setTexture(isAsleep || isBlinking ? `${texture}Asleep` : texture)

            if (isAsleep) {
                // In front of the blanket, whose ground line is lower than the seats
                sprite.setPosition(seat.x, seat.y).setDepth(600).setFlipX(false).setAlpha(1)
            } else {
                // Side by side, one step out of phase
                const x = Math.round(stroll.x + (index === 0 ? -8 : 8))
                const isHappy = this.scene.time.now < actor.joyUntil
                const height = isHappy ? 7 : stroll.moving ? 2.5 : 0
                const hop = Math.abs(Math.sin(seconds * (isHappy ? 9 : 7) + index * 1.6)) * height
                sprite.setPosition(x, Math.round(stroll.y - hop)).setDepth(stroll.y + index * 0.1)
                sprite.setFlipX(stroll.facing === -1).setAlpha(stroll.visibility)
                shadow.setPosition(x, Math.round(stroll.y - 1)).setDepth(stroll.y - 0.5)
            }
            shadow.setAlpha(isAsleep ? 0 : 0.22 * stroll.visibility)
            onlineDot
                .setVisible(actor.companion.isOnline)
                .setPosition(sprite.x, sprite.y - sprite.height - 4)
                .setAlpha(sprite.alpha)
            sleep.forEach((letter, order) => {
                const progress = (seconds / 2.6 + order / 2 + index / 3) % 1
                letter
                    .setVisible(isAsleep)
                    .setPosition(Math.round(sprite.x + 6 + progress * 7), Math.round(sprite.y - 20 - progress * 15))
                    .setAlpha(1 - progress)
            })
        })
    }

    /** Someone connected in the middle of the night gets up. */
    private isAsleep({ companion }: CompanionActor): boolean {
        return !companion.isOnline && isBedtime(localHour(this.now(), CHATOU.timeZone))
    }
}
