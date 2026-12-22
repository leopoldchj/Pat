import Phaser from "phaser"
import { WORLD_HEIGHT, WORLD_WIDTH } from "./geography"
import type { Point } from "./motion"

const DRAG_THRESHOLD = 8

/** Moving around the map: drag, pinch, wheel and arrow keys. */
export class CameraControls {
    private readonly camera: Phaser.Cameras.Scene2D.Camera
    private dragDistance = 0
    private inertia = { x: 0, y: 0 }
    private pinchDistance = 0
    private wheelTotal = 0
    private arrows?: Phaser.Types.Input.Keyboard.CursorKeys

    constructor(
        private readonly scene: Phaser.Scene,
        start: Point
    ) {
        this.camera = scene.cameras.main
        this.camera.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
        this.camera.setZoom(this.zoomLimits().initial)
        this.camera.centerOn(start.x, start.y)
        this.scene.scale.on("resize", () => this.setZoom(this.camera.zoom))
        this.setUpControls()
    }

    /** Tells a tap from the end of a drag. */
    get isDragging(): boolean {
        return this.dragDistance >= DRAG_THRESHOLD * this.pixelRatio()
    }

    update(delta: number): void {
        const camera = this.camera
        const step = delta * 0.25
        if (document.activeElement === document.body && this.arrows) {
            if (this.arrows.left.isDown) camera.scrollX -= step
            if (this.arrows.right.isDown) camera.scrollX += step
            if (this.arrows.up.isDown) camera.scrollY -= step
            if (this.arrows.down.isDown) camera.scrollY += step
        }
        if (!this.scene.input.activePointer.isDown) {
            camera.scrollX += this.inertia.x
            camera.scrollY += this.inertia.y
            const friction = Math.pow(0.9, delta / 16)
            this.inertia = { x: this.inertia.x * friction, y: this.inertia.y * friction }
        }
        // The camera only clamps what it draws: without this, dragging past an
        // edge would have to be undone before the map moves again
        camera.scrollX = camera.clampX(camera.scrollX)
        camera.scrollY = camera.clampY(camera.scrollY)
    }

    private pixelRatio(): number {
        return this.scene.scale.displayScale.x
    }

    /** Whole numbers only, otherwise pixels would have uneven sizes. */
    private zoomLimits(): { min: number; max: number; initial: number } {
        const { width, height } = this.scene.scale.gameSize
        const min = Math.max(1, Math.ceil(Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT)))
        const initial = Math.max(min, Math.round(Math.max(width / 560, this.pixelRatio() * 1.6)))
        return { min, max: initial + 3, initial }
    }

    private setZoom(zoom: number): void {
        const { min, max } = this.zoomLimits()
        this.camera.setZoom(Phaser.Math.Clamp(Math.round(zoom), min, max))
    }

    private setUpControls(): void {
        this.scene.input.addPointer(1)
        this.arrows = this.scene.input.keyboard?.createCursorKeys()
        // Arrow keys must keep working in the chat field
        this.scene.input.keyboard?.disableGlobalCapture()

        this.scene.input.on("pointerdown", () => {
            this.dragDistance = 0
            this.pinchDistance = 0
            this.inertia = { x: 0, y: 0 }
        })
        this.scene.input.on("pointermove", (pointer: Phaser.Input.Pointer) => this.drag(pointer))
        this.scene.input.on("wheel", (_pointer: unknown, _over: unknown, _x: number, deltaY: number) => {
            this.wheelTotal += deltaY
            if (Math.abs(this.wheelTotal) < 60) return
            this.setZoom(this.camera.zoom - Math.sign(this.wheelTotal))
            this.wheelTotal = 0
        })
    }

    private drag(pointer: Phaser.Input.Pointer): void {
        const { pointer1, pointer2 } = this.scene.input
        if (pointer1.isDown && pointer2.isDown) {
            const distance = Phaser.Math.Distance.Between(pointer1.x, pointer1.y, pointer2.x, pointer2.y)
            if (this.pinchDistance === 0) this.pinchDistance = distance
            this.dragDistance = Infinity
            const ratio = distance / this.pinchDistance
            if (ratio > 1.25 || ratio < 0.8) {
                this.setZoom(this.camera.zoom + (ratio > 1 ? 1 : -1))
                this.pinchDistance = distance
            }
            return
        }
        // The button may have been released over a panel, which the map does not hear
        const isReleased = pointer.event instanceof MouseEvent && pointer.event.buttons === 0
        if (!pointer.isDown || isReleased) return
        const camera = this.camera
        const moveX = (pointer.x - pointer.prevPosition.x) / camera.zoom
        const moveY = (pointer.y - pointer.prevPosition.y) / camera.zoom
        this.dragDistance += Math.hypot(moveX, moveY) * camera.zoom
        if (this.dragDistance < DRAG_THRESHOLD * this.pixelRatio()) return
        camera.panEffect.reset()
        camera.scrollX -= moveX
        camera.scrollY -= moveY
        this.inertia = { x: -moveX, y: -moveY }
    }
}
