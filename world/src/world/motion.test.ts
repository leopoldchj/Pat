import { expect, test } from "vitest"
import { crossingProgress, poseOnRoute } from "./motion"

const stops = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
]
const options = { speed: 10, pause: 5 }

test("givenStartOfLap_whenComputingPose_thenRestsAtFirstStop", () => {
    const pose = poseOnRoute(stops, 2, options)

    expect(pose).toMatchObject({ x: 0, y: 0, moving: false })
})

test("givenMiddleOfLeg_whenComputingPose_thenIsHalfwayAndFacesTheNextStop", () => {
    const pose = poseOnRoute(stops, 10, options)

    expect(pose).toMatchObject({ x: 50, y: 0, moving: true, facing: 1 })
})

test("givenReturnLeg_whenComputingPose_thenFacesLeft", () => {
    const pose = poseOnRoute(stops, 25, options)

    expect(pose).toMatchObject({ x: 50, moving: true, facing: -1 })
})

test("givenOneFullLapLater_whenComputingPose_thenIsAtTheSamePlace", () => {
    const pose = poseOnRoute(stops, 10 + 30 * 1000, options)

    expect(pose.x).toBeCloseTo(50)
})

test("givenCrossingInProgress_whenComputingProgress_thenReturnsItsFraction", () => {
    expect(crossingProgress(125, { every: 100, lasts: 50 })).toBe(0.5)
})

test("givenCrossingFinished_whenComputingProgress_thenReturnsNull", () => {
    expect(crossingProgress(160, { every: 100, lasts: 50 })).toBeNull()
})
