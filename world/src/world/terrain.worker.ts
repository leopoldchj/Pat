import { paintTerrain } from "./art/terrain"

const canvas = paintTerrain()
const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height)
self.postMessage(pixels, { transfer: [pixels.data.buffer] })
