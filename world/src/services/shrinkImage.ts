const MAX_SIDE = 1920
const JPEG_QUALITY = 0.86

export function fitWithin(width: number, height: number, maxSide: number): { width: number; height: number } {
    const ratio = Math.min(1, maxSide / Math.max(width, height))
    return { width: Math.round(width * ratio), height: Math.round(height * ratio) }
}

export const isPicture = ({ type, name }: Pick<File, "type" | "name">) =>
    // Some browsers give no type to iPhone pictures
    type.startsWith("image/") || /\.(heic|heif)$/i.test(name)

/**
 * Lighter copy of a picture, sent faster and without the GPS position hidden in the file.
 * What the browser cannot read, such as HEIC outside Safari, is sent as is: the server converts it.
 */
export async function shrinkImage(file: File): Promise<File> {
    if (file.type === "image/gif") return file
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null)
    if (!bitmap) return file

    const canvas = document.createElement("canvas")
    Object.assign(canvas, fitWithin(bitmap.width, bitmap.height, MAX_SIDE))
    const context = canvas.getContext("2d")!
    // JPEG has no transparency
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY))
    return blob ? new File([blob], `${file.name.replace(/\.[^.]*$/, "")}.jpg`, { type: "image/jpeg" }) : file
}
