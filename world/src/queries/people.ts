import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "../auth/AuthContext"
import { useRealtimeEvent } from "../realtime/RealtimeProvider"
import type IUser from "../types/user"
import type { IUserPresence } from "../types/user"
import { WebSocketMessageType } from "../types/websockets"

export function useProfile() {
    const { api } = useAuth()
    return useQuery({ queryKey: ["profile"], queryFn: async () => (await api.get<IUser>("/profile/")).data })
}

export function usePartnerPresence() {
    const { api } = useAuth()
    const queryClient = useQueryClient()
    const refresh = useCallback(() => void queryClient.invalidateQueries({ queryKey: ["presence"] }), [queryClient])
    useRealtimeEvent(WebSocketMessageType.UserPresenceConnected, refresh)
    useRealtimeEvent(WebSocketMessageType.UserPresenceDisconnected, refresh)
    return useQuery({ queryKey: ["presence"], queryFn: async () => (await api.get<IUserPresence>("/presence/")).data })
}
