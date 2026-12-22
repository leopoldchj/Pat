import { expect, test } from "vitest"
import { darknessAt, localHour, skyTint, sunAltitude } from "./daylight"
import { CHATOU, MONTREAL } from "./geography"

const darknessIn = (place: typeof CHATOU, instant: string) => darknessAt(sunAltitude(new Date(instant), place.coordinates))

test("givenOneInstant_whenReadingBothCities_thenTheyAreSixHoursApart", () => {
    const instant = new Date("2026-12-22T14:30:00Z")

    const hours = [localHour(instant, "Europe/Paris"), localHour(instant, "America/Toronto")]

    expect(hours).toEqual([15.5, 9.5])
})

test("givenMorningInFrance_whenComputingDarkness_thenMontrealIsStillInTheNight", () => {
    const instant = "2026-12-22T10:00:00Z"

    expect([darknessIn(CHATOU, instant), darknessIn(MONTREAL, instant)]).toEqual([0, 1])
})

test("givenEveningInMontreal_whenComputingDarkness_thenBothSidesAreDark", () => {
    const instant = "2026-12-23T00:00:00Z"

    expect([darknessIn(CHATOU, instant), darknessIn(MONTREAL, instant)]).toEqual([1, 1])
})

test("givenSixPmInParis_whenComputingDarkness_thenIsNightInWinterAndDayInSummer", () => {
    expect([darknessIn(CHATOU, "2026-12-22T17:00:00Z"), darknessIn(CHATOU, "2026-06-21T16:00:00Z")]).toEqual([1, 0])
})

// Published times for Paris: 8:41 and 16:56 on 22 December, 5:47 and 21:58 on 21 June
test.each(["2026-12-22T07:41:00Z", "2026-12-22T15:56:00Z", "2026-06-21T03:47:00Z", "2026-06-21T19:58:00Z"])(
    "givenSunriseOrSunset%s_whenComputingAltitude_thenTheSunIsOnTheHorizon",
    (instant) => {
        expect(Math.abs(sunAltitude(new Date(instant), CHATOU.coordinates))).toBeLessThan(1.6)
    }
)

test("givenAHighSun_whenComputingTint_thenColoursAreUnchanged", () => {
    expect(skyTint(40)).toEqual([255, 255, 255])
})
