import { useRef } from "react"
import { useDeleteMessage, useForgetOlderMessages, useMessages, useSendMessage, withoutRepeats } from "../queries/messages"
import { useProfile } from "../queries/people"
import { PixelWindow } from "./PixelWindow"

const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })

export function ChatPanel({ onClose }: { onClose: () => void }) {
    const { data: profile } = useProfile()
    const { data, isPending, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useMessages()
    const sendMessage = useSendMessage()
    const deleteMessage = useDeleteMessage()
    const forgetOlderMessages = useForgetOlderMessages()
    const inputRef = useRef<HTMLTextAreaElement>(null)
    const messages = data ? withoutRepeats(data) : []

    const send = () => {
        const text = inputRef.current?.value.trim()
        if (!text || sendMessage.isPending) return
        sendMessage.mutate(text, {
            // Emptied on success only, so that a failure does not lose the text
            onSuccess: () => {
                if (inputRef.current) inputRef.current.value = ""
            },
        })
    }

    const close = () => {
        forgetOlderMessages()
        onClose()
    }

    return (
        <PixelWindow title="The mailbox" onClose={close}>
            {/* Newest first in the DOM, displayed bottom-up: opens on the latest message */}
            <ol className="messages">
                {messages.map((message) => {
                    const isMine = message.user === profile?.id || message.email === profile?.email
                    return (
                        <li key={message.id} className={isMine ? "message mine" : "message"}>
                            <p>{message.message}</p>
                            <footer>
                                {!isMine && <strong>{message.name}</strong>}
                                <time dateTime={message.created_at}>{formatDate(message.created_at)}</time>
                                {isMine && <button onClick={() => deleteMessage.mutate(message.id)}>Delete</button>}
                            </footer>
                        </li>
                    )
                })}
                {hasNextPage && (
                    <li className="older">
                        <button className="pixel-button" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
                            {isFetchingNextPage ? "Loading…" : "Older messages"}
                        </button>
                    </li>
                )}
                {isPending && <li className="notice">The postman is on his way…</li>}
                {isError && <li className="notice">The messages could not be loaded.</li>}
                {data && messages.length === 0 && <li className="notice">No letters yet. Write the first one!</li>}
            </ol>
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
