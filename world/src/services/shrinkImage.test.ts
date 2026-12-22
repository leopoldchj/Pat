import { expect, test } from "vitest"
import { fitWithin, isPicture } from "./shrinkImage"

test("givenALargePicture_whenFitting_thenKeepsItsProportions", () => {
    expect(fitWithin(4000, 3000, 1920)).toEqual({ width: 1920, height: 1440 })
})

test("givenASmallPicture_whenFitting_thenIsNotEnlarged", () => {
    expect(fitWithin(300, 200, 1920)).toEqual({ width: 300, height: 200 })
})

test.each([
    ["photo.jpg", "image/jpeg", true],
    ["IMG_1.HEIC", "", true],
    ["notes.pdf", "application/pdf", false],
])("givenFile%s_whenCheckingIfPicture_thenIsRecognised", (name, type, expected) => {
    expect(isPicture({ name, type })).toBe(expected)
})
