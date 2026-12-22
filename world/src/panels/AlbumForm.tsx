import { useState, type FormEvent } from "react"
import { resized, useSaveAlbum } from "../queries/albums"
import type { IAlbum } from "../types/album"
import { PicturePicker } from "./PicturePicker"

export function AlbumForm({ album, onSaved }: { album?: IAlbum; onSaved: (album: IAlbum) => void }) {
    const saveAlbum = useSaveAlbum(album?.id)
    const [cover, setCover] = useState<{ file: File; preview: string } | null>(null)
    const image = cover?.preview ?? (album?.cover_image && resized(album.cover_image, 480))

    const save = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const title = String(fields.get("title")).trim()
        if (!title || saveAlbum.isPending) return
        saveAlbum.mutate({ title, description: String(fields.get("description")).trim(), cover: cover?.file ?? null }, { onSuccess: onSaved })
    }

    return (
        <form className="sheet" onSubmit={save}>
            <label>
                Album name
                <input name="title" defaultValue={album?.title} maxLength={200} required autoFocus />
            </label>
            <label>
                Description (optional)
                <textarea name="description" rows={3} defaultValue={album?.description ?? ""} />
            </label>
            <div className="cover-choice">
                {image ? <img src={image} alt="Cover" /> : <span className="no-cover" />}
                <PicturePicker onPick={([file]) => setCover({ file, preview: URL.createObjectURL(file) })}>
                    {image ? "Change the cover" : "Choose a cover"}
                </PicturePicker>
            </div>
            {saveAlbum.isError && (
                <p role="alert" className="error">
                    The album could not be saved. Try again.
                </p>
            )}
            <button className="pixel-button primary" disabled={saveAlbum.isPending}>
                {saveAlbum.isPending ? "Saving…" : album ? "Save" : "Create the album"}
            </button>
        </form>
    )
}
