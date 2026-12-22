import { expect, test } from "vitest"
import { isChristmasSeason } from "./season"

test.each([
    ["2026-12-01T12:00:00Z", true],
    ["2026-12-25T12:00:00Z", true],
    ["2027-01-14T22:59:00Z", true],
    ["2027-01-14T23:00:00Z", false],
    ["2027-07-14T12:00:00Z", false],
    ["2027-11-30T12:00:00Z", false],
    ["2027-12-10T12:00:00Z", true],
])("given%s_whenCheckingTheSeason_thenChristmasIs%s", (instant, expected) => {
    expect(isChristmasSeason(new Date(instant))).toBe(expected)
})
