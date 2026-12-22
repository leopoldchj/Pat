/**
 * Every position is a pure function of the clock. Both of us therefore see the
 * same scene at the same moment, and the world goes on when nobody watches,
 * without the server storing or computing anything.
 */
export interface Point {
    x: number
    y: number
}

export interface Pose extends Point {
    moving: boolean
    /** 1 when heading right, -1 when heading left */
    facing: 1 | -1
}

interface RouteOptions {
    /** World pixels per second */
    speed: number
    /** Seconds spent at each stop */
    pause: number
    /** Seconds of offset, so that two travellers do not move in step */
    phase?: number
}

const positiveModulo = (value: number, modulo: number) => ((value % modulo) + modulo) % modulo

/** Walks around a closed loop of stops, resting at each of them. */
export function poseOnRoute(stops: Point[], seconds: number, options: RouteOptions): Pose {
    const legs = stops.map((from, index) => {
        const to = stops[(index + 1) % stops.length]
        return { from, to, travel: Math.hypot(to.x - from.x, to.y - from.y) / options.speed }
    })
    const lap = legs.reduce((total, leg) => total + leg.travel + options.pause, 0)
    let remaining = positiveModulo(seconds + (options.phase ?? 0), lap)

    for (const { from, to, travel } of legs) {
        const facing = to.x >= from.x ? 1 : -1
        if (remaining < options.pause) return { ...from, moving: false, facing }
        remaining -= options.pause
        if (remaining < travel) {
            const progress = remaining / travel
            return {
                x: from.x + (to.x - from.x) * progress,
                y: from.y + (to.y - from.y) * progress,
                moving: true,
                facing,
            }
        }
        remaining -= travel
    }
    return { ...stops[0], moving: false, facing: 1 }
}

/** Progress from 0 to 1 of something that crosses the map, null while it is away. */
export function crossingProgress(
    seconds: number,
    options: { every: number; lasts: number; phase?: number }
): number | null {
    const elapsed = positiveModulo(seconds + (options.phase ?? 0), options.every)
    return elapsed < options.lasts ? elapsed / options.lasts : null
}
