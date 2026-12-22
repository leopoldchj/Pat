import { useState, type FormEvent } from "react"
import { useAddPhoto } from "../queries/albums"
import { PicturePicker } from "./PicturePicker"

export interface PickedPicture {
    id: string
    image: File
    preview: string
    caption: string
    location: string
}

export const pickPictures = (files: File[]): PickedPicture[] =>
    files.map((image) => ({ id: crypto.randomUUID(), image, preview: URL.createObjectURL(image), caption: "", location: "" }))

/** Pictures sent at the same time: more would slow the phone and the server down. */
const PARALLEL_UPLOADS = 3

interface PhotoUploaderProps {
    albumId: number
    pictures: PickedPicture[]
    onChange: (update: (pictures: PickedPicture[]) => PickedPicture[]) => void
    onDone: () => void
}

export function PhotoUploader({ albumId, pictures, onChange, onDone }: PhotoUploaderProps) {
    const addPhoto = useAddPhoto(albumId)
    const [shared, setShared] = useState({ caption: "", location: "" })
    const [progress, setProgress] = useState<{ sent: number; total: number } | null>(null)
    const [hasFailed, setHasFailed] = useState(false)

    const edit = (id: string, change: Partial<PickedPicture>) =>
        onChange((current) => current.map((picture) => (picture.id === id ? { ...picture, ...change } : picture)))
    const remove = ({ id, preview }: PickedPicture) => {
        URL.revokeObjectURL(preview)
        onChange((current) => current.filter((picture) => picture.id !== id))
    }

    const send = async (event: FormEvent) => {
        event.preventDefault()
        if (progress) return
        const queue = [...pictures]
        let failures = 0
        setHasFailed(false)
        setProgress({ sent: 0, total: queue.length })

        const sendNext = async (): Promise<void> => {
            const picture = queue.shift()
            if (!picture) return
            try {
                await addPhoto.mutateAsync({
                    image: picture.image,
                    caption: picture.caption.trim() || shared.caption.trim(),
                    location: picture.location.trim() || shared.location.trim(),
                })
                // Only what could not be sent stays on screen, ready for another try
                remove(picture)
                setProgress((current) => current && { ...current, sent: current.sent + 1 })
            } catch {
                failures++
            }
            return sendNext()
        }
        await Promise.all(Array.from({ length: PARALLEL_UPLOADS }, sendNext))
        setProgress(null)
        if (failures > 0) setHasFailed(true)
        else onDone()
    }

    return (
        <form className="uploader" onSubmit={send}>
            <fieldset disabled={!!progress}>
                <input
                    aria-label="Caption for all"
                    placeholder="Caption for all (optional)"
                    maxLength={255}
                    value={shared.caption}
                    onChange={({ target }) => setShared({ ...shared, caption: target.value })}
                />
                <input
                    aria-label="Place for all"
                    placeholder="Place for all (optional)"
                    maxLength={255}
                    value={shared.location}
                    onChange={({ target }) => setShared({ ...shared, location: target.value })}
                />
            </fieldset>
            <ul className="polaroids">
                {pictures.map((picture) => (
                    <li key={picture.id} className="picked">
                        <img src={picture.preview} alt={picture.image.name} />
                        <input
                            aria-label={`Caption of ${picture.image.name}`}
                            placeholder={shared.caption || "Caption"}
                            maxLength={255}
                            disabled={!!progress}
                            value={picture.caption}
                            onChange={({ target }) => edit(picture.id, { caption: target.value })}
                        />
                        <input
                            aria-label={`Place of ${picture.image.name}`}
                            placeholder={shared.location || "Place"}
                            maxLength={255}
                            disabled={!!progress}
                            value={picture.location}
                            onChange={({ target }) => edit(picture.id, { location: target.value })}
                        />
                        <button type="button" className="link" disabled={!!progress} onClick={() => remove(picture)}>
                            Remove
                        </button>
                    </li>
                ))}
            </ul>
            {hasFailed && (
                <p role="alert" className="error">
                    These photos were not sent. Try again.
                </p>
            )}
            {progress ? (
                <div className="progress" role="status">
                    <progress value={progress.sent} max={progress.total} />
                    {progress.sent} of {progress.total}
                </div>
            ) : (
                <div className="actions">
                    <PicturePicker multiple onPick={(files) => onChange((current) => [...current, ...pickPictures(files)])}>
                        Add more
                    </PicturePicker>
                    <button className="pixel-button primary" disabled={pictures.length === 0}>
                        {pictures.length > 1 ? `Send the ${pictures.length} photos` : "Send the photo"}
                    </button>
                </div>
            )}
        </form>
    )
}
