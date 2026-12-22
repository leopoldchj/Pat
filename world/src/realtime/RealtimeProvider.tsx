import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { WebSocketMessageTable } from "../types/websocket-messages"
import type { WebSocketMessageType } from "../types/websockets"
import { WebSocketClient } from "./WebSocketClient"

const RealtimeContext = createContext<WebSocketClient | null>(null)

export function RealtimeProvider({ token, children }: { token: string; children: ReactNode }) {
    const [client] = useState(() => new WebSocketClient())

    useEffect(() => {
        client.connect(`${window.location.origin}/ws/`, token)
        return () => client.disconnect()
    }, [client, token])

    return <RealtimeContext.Provider value={client}>{children}</RealtimeContext.Provider>
}

/** Runs the handler for each event of that type while the component is mounted. */
export function useRealtimeEvent<T extends WebSocketMessageType>(
    type: T,
    handler: (data: WebSocketMessageTable[T]) => void
): void {
    const client = useContext(RealtimeContext)
    if (!client) throw new Error("useRealtimeEvent must be used within a RealtimeProvider")

    useEffect(() => {
        client.bind(type, handler)
        return () => client.unbind(type, handler)
    }, [client, type, handler])
}
