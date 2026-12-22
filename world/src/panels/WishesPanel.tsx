import { useState, type FormEvent } from "react"
import { useCreateWish, useDeleteWish, useUpdateWish, useWishes, type WishDraft } from "../queries/wishes"
import type IBucketPoint from "../types/bucketspoints"
import { PixelWindow } from "./PixelWindow"

function readDraft(form: HTMLFormElement): WishDraft {
    const fields = new FormData(form)
    return { title: String(fields.get("title")).trim(), description: String(fields.get("description")).trim() }
}

const formatDay = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

function WishEditor({ wish, onDone }: { wish: IBucketPoint; onDone: () => void }) {
    const updateWish = useUpdateWish()
    const deleteWish = useDeleteWish()

    const save = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const draft = readDraft(event.currentTarget)
        if (draft.title) updateWish.mutate({ id: wish.id, ...draft }, { onSuccess: onDone })
    }

    return (
        <form className="wish-editor" onSubmit={save}>
            <input name="title" aria-label="Title" defaultValue={wish.title} maxLength={255} required autoFocus />
            <input name="description" aria-label="Details" placeholder="Details (optional)" defaultValue={wish.description} />
            {(updateWish.isError || deleteWish.isError) && (
                <p role="alert" className="error">
                    That did not work. Try again.
                </p>
            )}
            <div>
                <button className="pixel-button primary" disabled={updateWish.isPending}>
                    Save
                </button>
                <button type="button" className="pixel-button" onClick={onDone}>
                    Cancel
                </button>
                <button type="button" className="link" disabled={deleteWish.isPending} onClick={() => deleteWish.mutate(wish.id)}>
                    Delete
                </button>
            </div>
        </form>
    )
}

export function WishesPanel({ onClose }: { onClose: () => void }) {
    const { data: wishes, isPending, isError } = useWishes()
    const createWish = useCreateWish()
    const updateWish = useUpdateWish()
    const [editedId, setEditedId] = useState<number | null>(null)
    const [isDoneHidden, setIsDoneHidden] = useState(false)
    const [search, setSearch] = useState("")

    const doneCount = wishes?.filter(({ completed }) => completed).length ?? 0
    const wanted = search.trim().toLowerCase()
    const shown = wishes?.filter(
        ({ title, description, completed }) => !(isDoneHidden && completed) && `${title} ${description}`.toLowerCase().includes(wanted)
    )

    const add = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = event.currentTarget
        const draft = readDraft(form)
        // Emptied on success only, so that a failure does not lose the text
        if (draft.title && !createWish.isPending) createWish.mutate(draft, { onSuccess: () => form.reset() })
    }

    return (
        <PixelWindow title="Our bucket list" onClose={onClose}>
            {!!wishes?.length && (
                <div className="wish-tools">
                    <input type="search" aria-label="Search" placeholder="Search…" value={search} onChange={(event) => setSearch(event.target.value)} />
                    <button className="pixel-button" aria-pressed={isDoneHidden} onClick={() => setIsDoneHidden(!isDoneHidden)}>
                        {isDoneHidden ? "Show all" : "Still to do"}
                    </button>
                    <span>
                        {doneCount} of {wishes.length} done
                    </span>
                </div>
            )}
            <ul className="wishes">
                {shown?.map((wish) => (
                    <li key={wish.id} className={wish.completed ? "done" : undefined}>
                        {editedId === wish.id ? (
                            <WishEditor wish={wish} onDone={() => setEditedId(null)} />
                        ) : (
                            <>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={wish.completed}
                                        onChange={() => updateWish.mutate({ id: wish.id, completed: !wish.completed })}
                                    />
                                    <span>
                                        <strong>{wish.title}</strong>
                                        {wish.description && <span>{wish.description}</span>}
                                        <small>Added on {formatDay(wish.created_at)}</small>
                                    </span>
                                </label>
                                <button className="link" aria-label={`Edit ${wish.title}`} onClick={() => setEditedId(wish.id)}>
                                    Edit
                                </button>
                            </>
                        )}
                    </li>
                ))}
                {isPending && <li className="notice">Unfolding the list…</li>}
                {isError && <li className="notice">The list could not be loaded.</li>}
                {wishes?.length === 0 && <li className="notice">Nothing yet. What is your first wish?</li>}
                {!!wishes?.length && shown?.length === 0 && <li className="notice">Nothing to show here.</li>}
            </ul>
            {(createWish.isError || updateWish.isError) && (
                <p role="alert" className="error">
                    That did not work. Try again.
                </p>
            )}
            <form className="wish-form" onSubmit={add}>
                <input name="title" aria-label="New wish" placeholder="A new wish…" maxLength={255} required />
                <input name="description" aria-label="Details" placeholder="Details (optional)" />
                <button className="pixel-button primary" disabled={createWish.isPending}>
                    Add
                </button>
            </form>
        </PixelWindow>
    )
}
