import { useState, type DragEvent } from "react"
import { resized, useAlbums, usePhotos } from "../queries/albums"
import { isPicture } from "../services/shrinkImage"
import type { IAlbum } from "../types/album"
import { AlbumForm } from "./AlbumForm"
import { PhotoUploader, pickPictures, type PickedPicture } from "./PhotoUploader"
import { PhotoViewer } from "./PhotoViewer"
import { PicturePicker } from "./PicturePicker"
import { PixelWindow } from "./PixelWindow"

export function AlbumsPanel({ onClose }: { onClose: () => void }) {
    const { data: albums, isPending, isError } = useAlbums()
    const [albumId, setAlbumId] = useState<number | null>(null)
    const [isCreating, setIsCreating] = useState(false)
    // Read from the list, so that a change made by the other one shows up
    const album = albums?.find(({ id }) => id === albumId)

    if (album) return <AlbumWindow key={album.id} album={album} onClose={onClose} onBack={() => setAlbumId(null)} />
    if (isCreating) {
        return (
            <PixelWindow key="new" title="New album" onClose={onClose} onBack={() => setIsCreating(false)}>
                <AlbumForm
                    onSaved={({ id }) => {
                        setIsCreating(false)
                        setAlbumId(id)
                    }}
                />
            </PixelWindow>
        )
    }
    return (
        <PixelWindow key="albums" title="Our albums" onClose={onClose}>
            {isPending && <p className="notice">Getting the albums out…</p>}
            {isError && <p className="notice">The albums could not be loaded.</p>}
            {albums?.length === 0 && <p className="notice">No albums yet. Create the first one!</p>}
            <ul className="polaroids">
                {albums?.map((item) => (
                    <li key={item.id}>
                        <button onClick={() => setAlbumId(item.id)}>
                            {item.cover_image ? <img src={resized(item.cover_image, 480)} alt="" loading="lazy" /> : <span className="no-cover" />}
                            <strong>{item.title}</strong>
                            <small>{item.nb_photos !== 1 ? `${item.nb_photos} photos` : `${item.nb_photos} photo`}</small>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="actions">
                <button className="pixel-button primary" onClick={() => setIsCreating(true)}>
                    New album
                </button>
            </div>
        </PixelWindow>
    )
}

/** Waits for the window to be open: nothing can be scrolled before. */
const bringIntoView = (element: HTMLElement | null) => {
    if (element) requestAnimationFrame(() => element.scrollIntoView({ block: "center" }))
}

function AlbumWindow({ album, onClose, onBack }: { album: IAlbum; onClose: () => void; onBack: () => void }) {
    const { data: photos, isPending, isError } = usePhotos(album.id)
    const [isEditing, setIsEditing] = useState(false)
    const [picked, setPicked] = useState<PickedPicture[] | null>(null)
    const [photoId, setPhotoId] = useState<number | null>(null)
    const [lastSeenId, setLastSeenId] = useState<number | null>(null)
    const index = photos?.findIndex(({ id }) => id === photoId) ?? -1
    const photo = photos?.[index]

    if (isEditing) {
        return (
            <PixelWindow key="edit" title="Edit the album" onClose={onClose} onBack={() => setIsEditing(false)}>
                <AlbumForm album={album} onSaved={() => setIsEditing(false)} />
            </PixelWindow>
        )
    }
    if (picked) {
        return (
            <PixelWindow key="upload" title="Add photos" onClose={onClose} onBack={() => setPicked(null)}>
                <PhotoUploader
                    albumId={album.id}
                    pictures={picked}
                    onChange={(update) => setPicked((current) => current && update(current))}
                    onDone={() => setPicked(null)}
                />
            </PixelWindow>
        )
    }
    if (photos && photo) {
        const goTo = (position: number) => (photos[position] ? () => setPhotoId(photos[position].id) : undefined)
        const backToPhotos = () => {
            setLastSeenId(photo.id)
            setPhotoId(null)
        }
        return (
            <PixelWindow key="photo" title={album.title} onClose={onClose} onBack={backToPhotos}>
                <PhotoViewer
                    key={photo.id}
                    albumId={album.id}
                    photo={photo}
                    neighbours={[photos[index - 1], photos[index + 1]].filter(Boolean)}
                    onPrevious={goTo(index - 1)}
                    onNext={goTo(index + 1)}
                    onGone={() => setPhotoId(null)}
                />
            </PixelWindow>
        )
    }

    const drop = (event: DragEvent) => {
        event.preventDefault()
        const files = Array.from(event.dataTransfer.files).filter(isPicture)
        if (files.length > 0) setPicked(pickPictures(files))
    }
    return (
        <PixelWindow key="photos" title={album.title} onClose={onClose} onBack={onBack}>
            <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={drop}>
                {album.description && <p>{album.description}</p>}
                {isPending && <p className="notice">Loading…</p>}
                {isError && <p className="notice">The photos could not be loaded.</p>}
                {photos?.length === 0 && <p className="notice">This album is empty. Add the first photo!</p>}
                <ul className="polaroids">
                    {photos?.map((item) => (
                        <li key={item.id} ref={item.id === lastSeenId ? bringIntoView : undefined}>
                            <button onClick={() => setPhotoId(item.id)}>
                                <img src={resized(item.image_url, 480)} alt={item.caption || "Photo"} loading="lazy" />
                                {item.caption && <strong>{item.caption}</strong>}
                                {item.location && <small>{item.location}</small>}
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="actions">
                <PicturePicker primary multiple onPick={(files) => setPicked(pickPictures(files))}>
                    Add photos
                </PicturePicker>
                <button className="pixel-button" onClick={() => setIsEditing(true)}>
                    Edit the album
                </button>
            </div>
        </PixelWindow>
    )
}
