import { useCallback } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "../auth/AuthContext"
import { useRealtimeEvent } from "../realtime/RealtimeProvider"
import type IBucketPoint from "../types/bucketspoints"
import type { BucketPointCreated, BucketPointDeleted, BucketPointUpdated } from "../types/websocket-interfaces"
import { WebSocketMessageType } from "../types/websockets"

const WISHES_KEY = ["bucketpoints"]

export type WishDraft = Pick<IBucketPoint, "title" | "description">

/** The same change arrives from the answer and from the WebSocket: applying it twice is harmless. */
export function withWish(wishes: IBucketPoint[], wish: IBucketPoint): IBucketPoint[] {
    return wishes.some(({ id }) => id === wish.id) ? wishes.map((known) => (known.id === wish.id ? wish : known)) : [wish, ...wishes]
}

function useWishesCache() {
    const queryClient = useQueryClient()
    const change = useCallback(
        (update: (wishes: IBucketPoint[]) => IBucketPoint[]) =>
            queryClient.setQueryData<IBucketPoint[]>(WISHES_KEY, (wishes) => wishes && update(wishes)),
        [queryClient]
    )
    const save = useCallback((wish: IBucketPoint) => change((wishes) => withWish(wishes, wish)), [change])
    const remove = useCallback((removedId: number) => change((wishes) => wishes.filter(({ id }) => id !== removedId)), [change])
    return { save, remove }
}

export function useWishes() {
    const { api } = useAuth()
    return useQuery({
        queryKey: WISHES_KEY,
        queryFn: async () => (await api.get<IBucketPoint[]>("/bucketpoints/")).data,
    })
}

export function useCreateWish() {
    const { api } = useAuth()
    const { save } = useWishesCache()
    return useMutation({
        mutationFn: async (draft: WishDraft) => (await api.post<IBucketPoint>("/bucketpoints/", draft)).data,
        onSuccess: save,
    })
}

export function useUpdateWish() {
    const { api } = useAuth()
    const { save } = useWishesCache()
    return useMutation({
        mutationFn: async ({ id, ...changes }: Partial<IBucketPoint> & { id: number }) =>
            (await api.put<IBucketPoint>(`/bucketpoints/${id}/`, changes)).data,
        onSuccess: save,
    })
}

export function useDeleteWish() {
    const { api } = useAuth()
    const { remove } = useWishesCache()
    return useMutation({
        mutationFn: (id: number) => api.delete(`/bucketpoints/${id}/`),
        onSuccess: (_response, id) => remove(id),
    })
}

/** Applies what the other one adds, ticks or removes. */
export function useWishesSync(): void {
    const { save, remove } = useWishesCache()
    const saveWish = useCallback(({ data }: BucketPointCreated | BucketPointUpdated) => save(data), [save])
    const removeWish = useCallback(({ id }: BucketPointDeleted) => remove(Number(id)), [remove])
    useRealtimeEvent(WebSocketMessageType.BucketPointCreated, saveWish)
    useRealtimeEvent(WebSocketMessageType.BucketPointUpdated, saveWish)
    useRealtimeEvent(WebSocketMessageType.BucketPointDeleted, removeWish)
}
