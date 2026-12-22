import type Phaser from "phaser"
import type { CameraControls } from "./CameraControls"
import { ABOVE_EVERYTHING } from "./layers"

type Sprite = Phaser.GameObjects.Image

/** What happens when something is tapped: speech bubbles and hearts. */
export class Interactions {
    private bubble: Phaser.GameObjects.Text | null = null

    constructor(
        private readonly scene: Phaser.Scene,
        private readonly controls: CameraControls
    ) {}

    makeTappable(sprite: Sprite, onTap: () => void): void {
        sprite.setInteractive({ useHandCursor: true })
        sprite.on("pointerup", () => {
            if (!this.controls.isDragging) onTap()
        })
    }

    releaseHearts(target: Sprite): void {
        for (let index = 0; index < 4; index++) {
            const heart = this.scene.add.image(target.x + (index - 1.5) * 7, target.y - 18, "heart").setDepth(ABOVE_EVERYTHING + 5)
            this.scene.tweens.add({
                targets: heart,
                y: heart.y - 20 - index * 3,
                alpha: 0,
                delay: index * 90,
                duration: 1000,
                onComplete: () => heart.destroy(),
            })
        }
    }

    say(target: Sprite, line: string): void {
        this.bubble?.destroy()
        const zoom = this.scene.cameras.main.zoom
        const bubble = this.scene.add
            .text(target.x, target.y - target.height - 10, line, {
                fontFamily: '"Jersey 10"',
                fontSize: `${13 * zoom}px`,
                color: "#4a2f2c",
                backgroundColor: "#fffaf0",
                padding: { x: 5 * zoom, y: 3 * zoom },
            })
            .setScale(1 / zoom)
            .setOrigin(0.5, 1)
            .setDepth(ABOVE_EVERYTHING + 10)
        this.bubble = bubble
        this.scene.time.delayedCall(2200, () => {
            if (this.bubble === bubble) this.bubble = null
            bubble.destroy()
        })
    }
}
