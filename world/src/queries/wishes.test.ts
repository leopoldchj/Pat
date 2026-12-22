import { expect, test } from "vitest"
import { withWish } from "./wishes"

const wish = (id: number, title = "Un pique-nique") => ({ id, title, description: "", completed: false, created_at: "2026-12-22T10:00:00Z" })

test("givenANewWish_whenApplied_thenComesFirst", () => {
    expect(withWish([wish(1)], wish(2)).map(({ id }) => id)).toEqual([2, 1])
})

test("givenAKnownWish_whenApplied_thenIsReplacedInPlace", () => {
    const wishes = withWish([wish(2), wish(1)], wish(1, "Une randonnée"))

    expect(wishes.map(({ title }) => title)).toEqual(["Un pique-nique", "Une randonnée"])
})
