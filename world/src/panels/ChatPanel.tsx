import { useRef } from "react"
import { Virtuoso, type Components, type VirtuosoHandle } from "react-virtuoso"
import { useDeleteMessage, useForgetOlderMessages, useMessages, useSendMessage, toConversation } from "../queries/messages"
import { useProfile } from "../queries/people"
import type Message from "../types/messages"
import { PixelWindow } from "./PixelWindow"

const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

/** The list counts from here, so that adding older messages above keeps the others in place. */
const FIRST_INDEX = 1_000_000

const listParts: Components<Message, { isLoadingOlder: boolean }> = {
    Header: ({ context }) => <p className="older">{context?.isLoadingOlder && "Loading…"}</p>,
}

export function ChatPanel({ onClose }: { onClose: () => void }) {
    const { data: profile } = useProfile()
    const { data, isPending, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useMessages()
    const sendMessage = useSendMessage()
    const deleteMessage = useDeleteMessage()
    const forgetOlderMessages = useForgetOlderMessages()
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const listRef = useRef<VirtuosoHandle>(null)
    const { messages, olderCount } = data ? toConversation(data) : { messages: [], olderCount: 0 }
    const isMine = (message: Message) => message.user === profile?.id || message.email === profile?.email

    const send = () => {
        const text = inputRef.current?.value.trim()
        if (!text || sendMessage.isPending) return
        sendMessage.mutate(text, {
            // Emptied on success only, so that a failure does not lose the text
            onSuccess: () => {
                if (inputRef.current) inputRef.current.value = ""
                // Back to the bottom, where the list then follows the new message
                listRef.current?.scrollToIndex({ index: "LAST", align: "end" })
            },
        })
    }

    const close = () => {
        forgetOlderMessages()
        onClose()
    }

    return (
        <PixelWindow title="The mailbox" onClose={close}>
            {messages.length > 0 ? (
                // Only the messages around the visible ones are in the page
                <Virtuoso
                    ref={listRef}
                    className="messages"
                    data={messages}
                    context={{ isLoadingOlder: isFetchingNextPage }}
                    components={listParts}
                    computeItemKey={(_, message) => message.id}
                    firstItemIndex={FIRST_INDEX - olderCount}
                    initialTopMostItemIndex={{ index: "LAST", align: "end" }}
                    alignToBottom
                    increaseViewportBy={400}
                    startReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
                    followOutput="smooth"
                    itemContent={(_, message) => (
                        <div className="message-row">
                            <article className={isMine(message) ? "message mine" : "message"}>
                                <p>{message.message}</p>
                                <footer>
                                    {!isMine(message) && <strong>{message.name}</strong>}
                                    <time dateTime={message.created_at}>{formatDate(message.created_at)}</time>
                                    {isMine(message) && <button onClick={() => deleteMessage.mutate(message.id)}>Delete</button>}
                                </footer>
                            </article>
                        </div>
                    )}
                />
            ) : (
                <div className="messages">
                    {isPending && <p className="notice">The postman is on his way…</p>}
                    {isError && <p className="notice">The messages could not be loaded.</p>}
                    {data && <p className="notice">No letters yet. Write the first one!</p>}
                </div>
            )}
            {(sendMessage.isError || deleteMessage.isError) && (
                <p role="alert" className="error">
                    {sendMessage.isError ? "The message was not sent. Try again." : "The message could not be deleted."}
                </p>
            )}
            <form
                className="composer"
                onSubmit={(event) => {
                    event.preventDefault()
                    send()
                }}
            >
                <textarea
                    ref={inputRef}
                    rows={2}
                    aria-label="Your message"
                    placeholder="Write a little note…"
                    autoFocus
                    onKeyDown={(event) => {
                        const isSending = event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing
                        if (!isSending) return
                        event.preventDefault()
                        send()
                    }}
                />
                <button className="pixel-button primary" disabled={sendMessage.isPending}>
                    Send
                </button>
            </form>
        </PixelWindow>
    )
}
