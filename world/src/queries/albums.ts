import { useCallback } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAuth } from "../auth/AuthContext"
import { useRealtimeEvent } from "../realtime/RealtimeProvider"
import { shrinkImage } from "../services/shrinkImage"
import type { IAlbum } from "../types/album"
import type { Photo } from "../types/photo"
import type { PhotoMoved } from "../types/websocket-interfaces"
import { WebSocketMessageType } from "../types/websockets"

const ALBUMS_KEY = ["albums"]
const photosKey = (albumId: number) => ["photos", albumId]

export interface AlbumDraft {
    title: string
    description: string
    cover: File | null
}

export interface PhotoDraft {
    image: File
    caption: string
    location: string
}

export function useAlbums() {
    const { api } = useAuth()
    return useQuery({ queryKey: ALBUMS_KEY, queryFn: async () => (await api.get<IAlbum[]>("/albums/")).data })
}

export function usePhotos(albumId: number) {
    const { api } = useAuth()
    return useQuery({
        queryKey: photosKey(albumId),
        queryFn: async () => (await api.get<{ photos: Photo[] }>(`/photos/${albumId}/`)).data.photos,
    })
}

/** Reloads the albums, with their number of photos, and the photos of those that changed. */
function useRefresh() {
    const queryClient = useQueryClient()
    return useCallback(
        (...albumIds: number[]) => {
            queryClient.invalidateQueries({ queryKey: ALBUMS_KEY })
            for (const albumId of albumIds) queryClient.invalidateQueries({ queryKey: photosKey(Number(albumId)) })
        },
        [queryClient]
    )
}

/** Creates the album, or changes it when it has an id. */
export function useSaveAlbum(albumId?: number) {
    const { api } = useAuth()
    const refresh = useRefresh()
    return useMutation({
        mutationFn: async ({ title, description, cover }: AlbumDraft) => {
            const form = new FormData()
            form.append("title", title)
            form.append("description", description)
            if (cover) form.append("image", await shrinkImage(cover))
            const { data } = await (albumId ? api.put<IAlbum>(`/albums/${albumId}/`, form) : api.post<IAlbum>("/albums/", form))
            return data
        },
        onSuccess: () => refresh(),
    })
}

export function useAddPhoto(albumId: number) {
    const { api } = useAuth()
    const refresh = useRefresh()
    return useMutation({
        mutationFn: async ({ image, caption, location }: PhotoDraft) => {
            const form = new FormData()
            form.append("image", await shrinkImage(image))
            if (caption) form.append("caption", caption)
            if (location) form.append("location", location)
            await api.post(`/photos/${albumId}/`, form)
        },
        onSuccess: () => refresh(albumId),
    })
}

export function useUpdatePhoto(albumId: number, photoId: number) {
    const { api } = useAuth()
    const refresh = useRefresh()
    return useMutation({
        mutationFn: (changes: { caption: string; location: string; target_album_id: number }) =>
            api.patch(`/photos/${albumId}/${photoId}/`, changes),
        onSuccess: (_response, { target_album_id }) => refresh(albumId, target_album_id),
    })
}

export function useCopyPhoto(albumId: number, photoId: number) {
    const { api } = useAuth()
    const refresh = useRefresh()
    return useMutation({
        mutationFn: (targetAlbumId: number) => api.post(`/photos/${albumId}/${photoId}/copy/`, { target_album_id: targetAlbumId }),
        onSuccess: (_response, targetAlbumId) => refresh(targetAlbumId),
    })
}

export function useDeletePhoto(albumId: number, photoId: number) {
    const { api } = useAuth()
    const refresh = useRefresh()
    return useMutation({
        mutationFn: () => api.delete(`/photos/${albumId}/${photoId}/`),
        onSuccess: () => refresh(albumId),
    })
}

/** Shows what the other one adds, changes or removes. */
export function useAlbumsSync(): void {
    const refresh = useRefresh()
    const refreshAlbums = useCallback(() => refresh(), [refresh])
    const refreshPhotos = useCallback(({ album_id }: { album_id: number }) => refresh(album_id), [refresh])
    const refreshBoth = useCallback(({ source_album_id, target_album_id }: PhotoMoved) => refresh(source_album_id, target_album_id), [refresh])
    useRealtimeEvent(WebSocketMessageType.AlbumCreated, refreshAlbums)
    useRealtimeEvent(WebSocketMessageType.AlbumUpdated, refreshAlbums)
    useRealtimeEvent(WebSocketMessageType.PhotoUploaded, refreshPhotos)
    useRealtimeEvent(WebSocketMessageType.PhotoUpdated, refreshPhotos)
    useRealtimeEvent(WebSocketMessageType.PhotoCopied, refreshPhotos)
    useRealtimeEvent(WebSocketMessageType.PhotoDeleted, refreshPhotos)
    useRealtimeEvent(WebSocketMessageType.PhotoMoved, refreshBoth)
}

/** The API serves resized images when asked for a width. */
export const resized = (path: string, width: 240 | 480 | 960 | 1920) => `${path}${path.includes("?") ? "&" : "?"}w=${width}`

export const downloadable = (path: string) => `${path}${path.includes("?") ? "&" : "?"}download=1`
