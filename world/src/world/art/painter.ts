/** Small drawing kit that only ever fills whole pixels, so nothing gets blurred. */
export class Painter {
    readonly canvas: HTMLCanvasElement
    private readonly context: CanvasRenderingContext2D

    constructor(
        readonly width: number,
        readonly height: number
    ) {
        this.canvas = document.createElement("canvas")
        this.canvas.width = width
        this.canvas.height = height
        this.context = this.canvas.getContext("2d", { willReadFrequently: true })!
    }

    rect(x: number, y: number, width: number, height: number, color: string): this {
        this.context.fillStyle = color
        this.context.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
        return this
    }

    dot(x: number, y: number, color: string): this {
        return this.rect(x, y, 1, 1, color)
    }

    ellipse(centerX: number, centerY: number, radiusX: number, radiusY: number, color: string): this {
        for (let y = -Math.ceil(radiusY); y <= radiusY; y++) {
            const half = radiusX * Math.sqrt(Math.max(0, 1 - (y / radiusY) ** 2))
            if (half >= 0.5) this.rect(centerX - half, centerY + y, half * 2, 1, color)
        }
        return this
    }

    line(fromX: number, fromY: number, toX: number, toY: number, color: string, size = 1): this {
        const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY), 1)
        for (let step = 0; step <= steps; step++) {
            const progress = step / steps
            this.rect(fromX + (toX - fromX) * progress, fromY + (toY - fromY) * progress, size, size, color)
        }
        return this
    }

    /** Symmetric roof: full width at the bottom, `topWidth` at the top. */
    roof(x: number, y: number, bottomWidth: number, topWidth: number, height: number, color: string, shade: string): this {
        for (let row = 0; row < height; row++) {
            const width = topWidth + ((bottomWidth - topWidth) * row) / (height - 1)
            this.rect(x + (bottomWidth - width) / 2, y + row, width, 1, row % 3 === 2 ? shade : color)
        }
        return this
    }

    stamp(image: HTMLCanvasElement, x: number, y: number): this {
        this.context.drawImage(image, Math.round(x), Math.round(y))
        return this
    }

    /** One-pixel border around the drawing, which makes it readable on any ground. */
    outline(color: string): this {
        const { width, height } = this
        const alpha = this.context.getImageData(0, 0, width, height).data
        const isFilled = (x: number, y: number) =>
            x >= 0 && y >= 0 && x < width && y < height && alpha[(y * width + x) * 4 + 3] > 0
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const touchesDrawing =
                    isFilled(x - 1, y) || isFilled(x + 1, y) || isFilled(x, y - 1) || isFilled(x, y + 1)
                if (!isFilled(x, y) && touchesDrawing) this.dot(x, y, color)
            }
        }
        return this
    }
}

export type Palette = Record<string, string>

/** Turns rows of letters into a sprite; "." is transparent. */
export function fromRows(rows: string[], palette: Palette, outline: string): HTMLCanvasElement {
    const width = Math.max(...rows.map((row) => row.length))
    const painter = new Painter(width + 2, rows.length + 2)
    rows.forEach((row, y) =>
        [...row].forEach((letter, x) => {
            if (letter !== ".") painter.dot(x + 1, y + 1, palette[letter])
        })
    )
    return painter.outline(outline).canvas
}

/** Same, for front-facing characters described by their left half only. */
export function fromLeftHalf(rows: string[], palette: Palette, outline: string): HTMLCanvasElement {
    const mirrored = rows.map((row) => row + [...row].reverse().join(""))
    return fromRows(mirrored, palette, outline)
}

/** Deterministic pseudo-random numbers: the scenery must be identical for everyone. */
export function seededRandom(seed: number): () => number {
    let state = seed
    return () => {
        state = (state + 0x6d2b79f5) | 0
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
    }
}
