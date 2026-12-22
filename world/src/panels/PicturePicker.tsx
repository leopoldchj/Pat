import type { ReactNode } from "react"
import { isPicture } from "../services/shrinkImage"

interface PicturePickerProps {
    children: ReactNode
    multiple?: boolean
    primary?: boolean
    onPick: (pictures: File[]) => void
}

export function PicturePicker({ children, multiple, primary, onPick }: PicturePickerProps) {
    return (
        <label className={primary ? "pixel-button primary picker" : "pixel-button picker"}>
            {children}
            <input
                type="file"
                accept="image/*,.heic,.heif"
                multiple={multiple}
                onChange={({ target }) => {
                    const pictures = Array.from(target.files ?? []).filter(isPicture)
                    // Allows picking the same file again
                    target.value = ""
                    if (pictures.length > 0) onPick(pictures)
                }}
            />
        </label>
    )
}
