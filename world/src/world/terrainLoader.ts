import TerrainWorker from "./terrain.worker?worker"

/** The ground is painted away from the page, which stays responsive meanwhile. */
function loadTerrain(): Promise<HTMLCanvasElement> {
    return new Promise((resolve, reject) => {
        const worker = new TerrainWorker()
        worker.onmessage = ({ data }: MessageEvent<ImageData>) => {
            const canvas = document.createElement("canvas")
            canvas.width = data.width
            canvas.height = data.height
            // Kept in ordinary memory: a canvas held by the graphics card can reach the game empty
            canvas.getContext("2d", { willReadFrequently: true })!.putImageData(data, 0, 0)
            worker.terminate()
            resolve(canvas)
        }
        worker.onerror = (event) => reject(new Error(`The ground could not be painted: ${event.message}`))
    })
}

/** Starts as soon as the map is downloaded, and is kept for the next login. */
export const terrain = loadTerrain()
