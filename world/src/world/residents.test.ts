import { expect, test } from "vitest"
import { landDistance } from "./art/terrain"
import { RESIDENTS } from "./residents"

const walkers = RESIDENTS.filter(({ texture }) => texture !== "duck")

test.each(walkers.map((resident) => [resident.id, resident] as const))("givenResident%s_whenWandering_thenStaysOnLand", (_id, resident) => {
    const wetSteps = Array.from({ length: 400 }, (_, second) => resident.poseAt(second)).filter(({ x, y }) => landDistance(x, y) <= 0)

    expect(wetSteps).toEqual([])
})
