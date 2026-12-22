import { expect, test } from "vitest"
import type Message from "../types/messages"
import { latestPageOnly, withoutRepeats, type MessagePages } from "./messages"

const pagesOf = (...pages: number[][]) =>
    ({ pages: pages.map((ids) => ({ results: ids.map((id) => ({ id }) as Message) })), pageParams: pages.map((_, index) => index + 1) }) as MessagePages

test("givenAMessageOnTwoPages_whenListing_thenItAppearsOnce", () => {
    const loaded = pagesOf([5, 4, 3], [3, 2, 1])

    const messages = withoutRepeats(loaded)

    expect(messages.map(({ id }) => id)).toEqual([5, 4, 3, 2, 1])
})

test("givenSeveralPages_whenKeepingTheLatest_thenOnlyTheFirstRemains", () => {
    const loaded = pagesOf([4, 3], [2, 1])

    const latest = latestPageOnly(loaded)

    expect(latest).toEqual(pagesOf([4, 3]))
})
