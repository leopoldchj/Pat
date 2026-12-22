import { expect, test } from "vitest"
import type Message from "../types/messages"
import { latestPageOnly, toConversation, type MessagePages } from "./messages"

const pagesOf = (...pages: number[][]) =>
    ({ pages: pages.map((ids) => ({ results: ids.map((id) => ({ id }) as Message) })), pageParams: pages.map((_, index) => index + 1) }) as MessagePages

test("givenAMessageOnTwoPages_whenListing_thenItAppearsOnce", () => {
    const loaded = pagesOf([5, 4, 3], [3, 2, 1])

    const { messages } = toConversation(loaded)

    expect(messages.map(({ id }) => id)).toEqual([1, 2, 3, 4, 5])
})

test("givenSeveralPages_whenKeepingTheLatest_thenOnlyTheFirstRemains", () => {
    const loaded = pagesOf([4, 3], [2, 1])

    const latest = latestPageOnly(loaded)

    expect(latest).toEqual(pagesOf([4, 3]))
})

test("givenAMessageReceivedLive_whenListing_thenTheOlderCountDoesNotMove", () => {
    const before = pagesOf([4, 3], [2, 1])
    const after = pagesOf([5, 4, 3], [2, 1])

    const counts = [before, after].map((loaded) => toConversation(loaded).olderCount)

    expect(counts).toEqual([2, 2])
})
