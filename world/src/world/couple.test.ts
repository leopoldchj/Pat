import { expect, test } from "vitest"
import { displayName, inSceneOrder } from "./couple"

const leo = { name: "Leo", isOnline: true }
const aurianne = { name: "Aurianne", isOnline: true }

test.each([[[leo, aurianne]], [[aurianne, leo]]] as const)("givenEitherOfUsLooking_whenOrdering_thenLeoComesFirst", ([me, partner]) => {
    expect(inSceneOrder([me, partner])).toEqual([leo, aurianne])
})

test("givenALowercaseUsername_whenDisplaying_thenStartsWithACapital", () => {
    expect(displayName("aurianne")).toBe("Aurianne")
})
