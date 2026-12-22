import { use, useEffect, useRef, type RefObject } from "react"
import Phaser from "phaser"
import { worldClock } from "./clock"
import type { Place } from "./geography"
import type { Companion } from "./Companions"
import { terrain } from "./terrainLoader"
import { WorldScene, type WorldItem } from "./WorldScene"

interface WorldMapProps {
    sceneRef: RefObject<WorldScene | null>
    companions: Companion[]
    hasUnread: boolean
    onOpen: (item: WorldItem) => void
    onPlaceChange: (place: Place | null) => void
}

export function WorldMap({ sceneRef, companions, hasUnread, onOpen, onPlaceChange }: WorldMapProps) {
    const ground = use(terrain)
    const containerRef = useRef<HTMLDivElement>(null)
    const callbacksRef = useRef({ onOpen, onPlaceChange })
    callbacksRef.current = { onOpen, onPlaceChange }

    // The game engine lives outside React: it is created once and torn down on unmount
    useEffect(() => {
        const ratio = window.devicePixelRatio || 1
        const size = () => ({ width: Math.round(window.innerWidth * ratio), height: Math.round(window.innerHeight * ratio) })
        const scene = new WorldScene(
            {
                onOpen: (item) => callbacksRef.current.onOpen(item),
                onPlaceChange: (place) => callbacksRef.current.onPlaceChange(place),
            },
            worldClock,
            ground
        )
        const game = new Phaser.Game({
            type: Phaser.AUTO,
            parent: containerRef.current!,
            ...size(),
            backgroundColor: "#4c99c7",
            pixelArt: true,
            scale: { mode: Phaser.Scale.NONE, zoom: 1 / ratio },
            // By default the engine also hears clicks made on the panels above the map,
            // and would open whatever lies underneath them
            input: { windowEvents: false },
            audio: { noAudio: true },
            banner: false,
            scene,
        })
        sceneRef.current = scene
        const resize = () => game.scale.resize(size().width, size().height)
        window.addEventListener("resize", resize)
        return () => {
            window.removeEventListener("resize", resize)
            sceneRef.current = null
            game.destroy(true)
        }
    }, [sceneRef, ground])

    useEffect(() => sceneRef.current?.setUnread(hasUnread), [sceneRef, hasUnread])
    useEffect(() => sceneRef.current?.setCompanions(companions), [sceneRef, companions])

    return <div ref={containerRef} className="world" />
}
