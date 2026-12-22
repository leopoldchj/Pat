import { useState, type FormEvent } from "react"
import { preload } from "react-dom"
import { downloadable, resized, useAlbums, useCopyPhoto, useDeletePhoto, useUpdatePhoto } from "../queries/albums"
import type { Photo } from "../types/photo"

interface PhotoViewerProps {
    albumId: number
    photo: Photo
    /** Loaded in advance, so that the arrows answer at once. */
    neighbours: Photo[]
    onPrevious?: () => void
    onNext?: () => void
    onGone: () => void
}

export function PhotoViewer({ albumId, photo, neighbours, onPrevious, onNext, onGone }: PhotoViewerProps) {
    const [mode, setMode] = useState<"view" | "edit" | "copy" | "delete">("view")
    const { data: albums } = useAlbums()
    const updatePhoto = useUpdatePhoto(albumId, photo.id)
    const copyPhoto = useCopyPhoto(albumId, photo.id)
    const deletePhoto = useDeletePhoto(albumId, photo.id)
    const otherAlbums = albums?.filter(({ id }) => id !== albumId) ?? []

    for (const { image_url } of neighbours) preload(resized(image_url, 1920), { as: "image", fetchPriority: "low" })

    const save = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const targetAlbumId = Number(fields.get("album"))
        updatePhoto.mutate(
            { caption: String(fields.get("caption")).trim(), location: String(fields.get("location")).trim(), target_album_id: targetAlbumId },
            { onSuccess: () => (targetAlbumId === albumId ? setMode("view") : onGone()) }
        )
    }
    const copy = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        copyPhoto.mutate(Number(new FormData(event.currentTarget).get("album")), { onSuccess: () => setMode("view") })
    }

    return (
        <div className="viewer">
            {/* The small picture, already loaded by the album, shows while the large one arrives */}
            <img
                src={resized(photo.image_url, 1920)}
                alt={photo.caption || "Photo"}
                style={{ backgroundImage: `url("${resized(photo.image_url, 480)}")` }}
            />

            {mode === "view" && (
                <>
                    <div className="photo-text">
                        <button className="pixel-button" aria-label="Previous photo" disabled={!onPrevious} onClick={onPrevious}>
                            &lt;
                        </button>
                        <p>
                            {photo.caption && <strong>{photo.caption}</strong>}
                            {photo.location && <span>{photo.location}</span>}
                            <small>{new Date(photo.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</small>
                        </p>
                        <button className="pixel-button" aria-label="Next photo" disabled={!onNext} onClick={onNext}>
                            &gt;
                        </button>
                    </div>
                    {copyPhoto.isSuccess && <p role="status">Copied!</p>}
                    <div className="actions">
                        <button className="pixel-button" onClick={() => setMode("edit")}>
                            Edit
                        </button>
                        {otherAlbums.length > 0 && (
                            <button className="pixel-button" onClick={() => setMode("copy")}>
                                Copy
                            </button>
                        )}
                        <a className="pixel-button" href={downloadable(photo.image_url)} download>
                            Download
                        </a>
                        <button className="pixel-button" onClick={() => setMode("delete")}>
                            Delete
                        </button>
                    </div>
                </>
            )}

            {mode === "edit" && (
                <form className="sheet" onSubmit={save}>
                    <label>
                        Caption
                        <input name="caption" defaultValue={photo.caption ?? ""} maxLength={255} autoFocus />
                    </label>
                    <label>
                        Place
                        <input name="location" defaultValue={photo.location ?? ""} maxLength={255} />
                    </label>
                    <label>
                        Album
                        <select name="album" defaultValue={albumId}>
                            {albums?.map(({ id, title }) => (
                                <option key={id} value={id}>
                                    {title}
                                </option>
                            ))}
                        </select>
                    </label>
                    {updatePhoto.isError && <Failure />}
                    <div className="actions">
                        <button className="pixel-button primary" disabled={updatePhoto.isPending}>
                            Save
                        </button>
                        <button type="button" className="pixel-button" onClick={() => setMode("view")}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {mode === "copy" && (
                <form className="sheet" onSubmit={copy}>
                    <label>
                        Copy to
                        <select name="album">
                            {otherAlbums.map(({ id, title }) => (
                                <option key={id} value={id}>
                                    {title}
                                </option>
                            ))}
                        </select>
                    </label>
                    {copyPhoto.isError && <Failure />}
                    <div className="actions">
                        <button className="pixel-button primary" disabled={copyPhoto.isPending}>
                            Copy
                        </button>
                        <button type="button" className="pixel-button" onClick={() => setMode("view")}>
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {mode === "delete" && (
                <div className="sheet">
                    <p>Delete this photo for both of you? It cannot be recovered.</p>
                    {deletePhoto.isError && <Failure />}
                    <div className="actions">
                        <button className="pixel-button primary" disabled={deletePhoto.isPending} onClick={() => deletePhoto.mutate(undefined, { onSuccess: onGone })}>
                            Yes, delete it
                        </button>
                        <button className="pixel-button" autoFocus onClick={() => setMode("view")}>
                            No, keep it
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

const Failure = () => (
    <p role="alert" className="error">
        That did not work. Try again.
    </p>
)
