import { expect, test } from "vitest"
import { landDistance } from "./art/terrain"
import { oiseX } from "./geography"
import { isBedtime, strollAt } from "./stroll"

const isOnBridge = (x: number, y: number) =>
    (Math.abs(x - 1300) < 11 && y > 638 && y < 716) || (Math.abs(x - oiseX(414)) < 26 && y > 404 && y < 424)

test("givenAFullTour_whenStrolling_thenBothOfUsNeverWalkOnWater", () => {
    const wetSteps = Array.from({ length: 3000 }, (_, second) => strollAt(second)).flatMap(({ x, y }) =>
        [x - 8, x + 8].filter((foot) => landDistance(foot, y) <= 0 && !isOnBridge(foot, y)).map((foot) => [Math.round(foot), Math.round(y)])
    )

    expect(wetSteps).toEqual([])
})

test("givenAFullTour_whenStrolling_thenVisitsTheFiveTowns", () => {
    const visited = new Set(Array.from({ length: 5 }, (_, visit) => strollAt(visit * 600 + 10).place.id))

    expect(visited.size).toBe(5)
})

test("givenTheEndOfAVisit_whenStrolling_thenFadesAway", () => {
    expect(strollAt(599.9).visibility).toBeLessThan(0.1)
})

test.each([[23.5, true], [3, true], [6, false], [14, false], [21, false]])("givenHour%s_whenCheckingBedtime_thenIs%s", (hour, expected) => {
    expect(isBedtime(hour)).toBe(expected)
})
