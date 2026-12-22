/** Local hour of day (0 to 24, with decimals) in a time zone. */
export function localHour(date: Date, timeZone: string): number {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(date)
    const read = (type: string) => Number(parts.find((part) => part.type === type)?.value)
    return read("hour") + read("minute") / 60
}

function smoothStep(start: number, end: number, value: number): number {
    const progress = Math.min(1, Math.max(0, (value - start) / (end - start)))
    return progress * progress * (3 - 2 * progress)
}

export interface Coordinates {
    latitude: number
    longitude: number
}

const RADIANS = Math.PI / 180

/**
 * Height of the sun above the horizon, in degrees, so that days are short in winter and long in summer.
 * Precise to a few minutes, which is plenty for a sky.
 */
export function sunAltitude(date: Date, { latitude, longitude }: Coordinates): number {
    const dayOfYear = (date.getTime() - Date.UTC(date.getUTCFullYear(), 0, 1)) / 86_400_000
    const season = 2 * Math.PI * ((dayOfYear - 81) / 365)
    const declination = 23.44 * Math.sin(season) * RADIANS
    // The sundial drifts from the clock by up to a quarter of an hour over the year
    const driftMinutes = 9.87 * Math.sin(2 * season) - 7.53 * Math.cos(season) - 1.5 * Math.sin(season)
    const utcHour = date.getUTCHours() + date.getUTCMinutes() / 60
    const hourAngle = (15 * (utcHour - 12 + driftMinutes / 60) + longitude) * RADIANS
    const sine =
        Math.sin(latitude * RADIANS) * Math.sin(declination) +
        Math.cos(latitude * RADIANS) * Math.cos(declination) * Math.cos(hourAngle)
    return Math.asin(sine) / RADIANS
}

/** 0 in full daylight, 1 once twilight is over. */
export function darknessAt(altitude: number): number {
    return 1 - smoothStep(-7, 5, altitude)
}

/** 0 most of the time, 1 at the peak of sunrise and sunset. */
export function goldenGlowAt(altitude: number): number {
    const darkness = darknessAt(altitude)
    return 4 * darkness * (1 - darkness)
}

type Rgb = [number, number, number]

const mix = (from: Rgb, to: Rgb, amount: number): Rgb =>
    from.map((channel, index) => channel + (to[index] - channel) * amount) as Rgb

const DAY: Rgb = [255, 255, 255]
const SUNSET: Rgb = [255, 206, 168]
const NIGHT: Rgb = [104, 112, 186]

/** Colour the world is multiplied by for that height of the sun. */
export function skyTint(altitude: number): Rgb {
    const dusk = mix(DAY, SUNSET, goldenGlowAt(altitude))
    return mix(dusk, NIGHT, darknessAt(altitude)).map(Math.round) as Rgb
}
