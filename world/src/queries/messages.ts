import { useCallback } from "react"
import { useInfiniteQuery, useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query"
import { useAuth } from "../auth/AuthContext"
import { useRealtimeEvent } from "../realtime/RealtimeProvider"
import type Message from "../types/messages"
import type { PaginatedResponse } from "../types/messages"
import type { MessageCreated, MessageDeleted } from "../types/websocket-interfaces"
import { WebSocketMessageType } from "../types/websockets"

const MESSAGES_KEY = ["messages", "paginated"]
export type MessagePages = InfiniteData<PaginatedResponse<Message>, number>

/** A message received since the first page was loaded shifts the next ones: the same message can come twice. */
function withoutRepeats({ pages }: MessagePages): Message[] {
    return [...new Map(pages.flatMap(({ results }) => results).map((message) => [message.id, message])).values()]
}

/** Oldest first, with the number of messages that came from the older pages. */
export function toConversation(loaded: MessagePages): { messages: Message[]; olderCount: number } {
    const messages = withoutRepeats(loaded).reverse()
    return { messages, olderCount: messages.length - loaded.pages[0].results.length }
}

export const latestPageOnly = ({ pages, pageParams }: MessagePages): MessagePages => ({
    pages: pages.slice(0, 1),
    pageParams: pageParams.slice(0, 1),
})

export function useMessages() {
    const { api } = useAuth()
    return useInfiniteQuery({
        queryKey: MESSAGES_KEY,
        initialPageParam: 1,
        queryFn: async ({ pageParam }) => {
            const { data } = await api.get<PaginatedResponse<Message>>("/messages/paginated/", { params: { page: pageParam } })
            return data
        },
        getNextPageParam: (lastPage, _pages, page) => (lastPage.next ? page + 1 : undefined),
    })
}

/** Drops the older pages, so that the mailbox always opens on a short list. */
export function useForgetOlderMessages(): () => void {
    const queryClient = useQueryClient()
    return () => queryClient.setQueryData<MessagePages>(MESSAGES_KEY, (loaded) => loaded && latestPageOnly(loaded))
}

export function useSendMessage() {
    const { api } = useAuth()
    return useMutation({ mutationFn: (message: string) => api.post("/messages/", { message }) })
}

export function useDeleteMessage() {
    const { api } = useAuth()
    return useMutation({ mutationFn: (id: number) => api.delete(`/messages/${id}/`) })
}

/** Applies the events sent by the server to the messages already loaded. */
export function useMessagesSync(): void {
    const queryClient = useQueryClient()

    const addMessage = useCallback(
        ({ message }: MessageCreated) =>
            queryClient.setQueryData<MessagePages>(MESSAGES_KEY, (loaded) => {
                if (!loaded || loaded.pages.some((page) => page.results.some(({ id }) => id === message.id))) return loaded
                const [first, ...others] = loaded.pages
                return { ...loaded, pages: [{ ...first, results: [message, ...first.results] }, ...others] }
            }),
        [queryClient]
    )
    const removeMessage = useCallback(
        ({ message }: MessageDeleted) => {
            queryClient.setQueryData<MessagePages>(MESSAGES_KEY, (loaded) =>
                loaded && {
                    ...loaded,
                    pages: loaded.pages.map((page) => ({
                        ...page,
                        results: page.results.filter(({ id }) => id !== Number(message.id)),
                    })),
                }
            )
            // The next pages have moved up by one: without this, a message would be skipped
            queryClient.invalidateQueries({ queryKey: MESSAGES_KEY })
        },
        [queryClient]
    )
    useRealtimeEvent(WebSocketMessageType.MessageCreated, addMessage)
    useRealtimeEvent(WebSocketMessageType.MessageDeleted, removeMessage)
}
