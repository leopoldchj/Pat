import { useEffect, useRef, type ReactNode } from "react"

interface PixelWindowProps {
    title: string
    onClose: () => void
    onBack?: () => void
    children: ReactNode
}

export function PixelWindow({ title, onClose, onBack, children }: PixelWindowProps) {
    const dialogRef = useRef<HTMLDialogElement>(null)

    // The native dialog brings the focus trap and the Escape key
    useEffect(() => {
        dialogRef.current?.showModal()
    }, [])

    return (
        <dialog
            ref={dialogRef}
            className="pixel-box window"
            aria-label={title}
            onClose={onClose}
            onClick={(event) => event.target === event.currentTarget && onClose()}
        >
            <div className="window-content">
                <header>
                    {onBack && (
                        <button className="pixel-button" onClick={onBack}>
                            Back
                        </button>
                    )}
                    <h2>{title}</h2>
                    <button className="pixel-button" onClick={onClose}>
                        Close
                    </button>
                </header>
                {children}
            </div>
        </dialog>
    )
}
