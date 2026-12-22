import { useMemo, useRef, useState } from "react"
import { useAuth } from "./auth/AuthContext"
import { AlbumsPanel } from "./panels/AlbumsPanel"
import { ChatPanel } from "./panels/ChatPanel"
import { WishesPanel } from "./panels/WishesPanel"
import { useAlbumsSync } from "./queries/albums"
import { useMessages, useMessagesSync } from "./queries/messages"
import { usePartnerPresence, useProfile } from "./queries/people"
import { useWishesSync } from "./queries/wishes"
import { worldClock } from "./world/clock"
import type { Place } from "./world/geography"
import { WorldMap } from "./world/WorldMap"
import type { WorldItem, WorldScene } from "./world/WorldScene"
import { displayName, inSceneOrder } from "./world/couple"

const LAST_READ_KEY = "lastReadMessage"

export default function Home() {
    const { logout } = useAuth()
    const sceneRef = useRef<WorldScene | null>(null)
    const [place, setPlace] = useState<Place | null>(null)
    const [openItem, setOpenItem] = useState<WorldItem | null>(null)
    const [lastRead, setLastRead] = useState(() => Number(localStorage.getItem(LAST_READ_KEY) ?? 0))
    const { data: profile } = useProfile()
    const { data: partner } = usePartnerPresence()
    const { data: messages } = useMessages()
    useMessagesSync()
    useWishesSync()
    useAlbumsSync()

    const latest = messages?.pages[0]?.results[0]
    const hasUnread = !!latest && !!profile && latest.id > lastRead && latest.email !== profile.email && openItem !== "chat"

    const companions = useMemo(
        () =>
            inSceneOrder([
                { name: displayName(profile?.username), isOnline: true },
                { name: displayName(partner?.name), isOnline: partner?.is_online ?? false },
            ]),
        [profile, partner]
    )

    const close = () => {
        if (openItem === "chat" && latest) {
            localStorage.setItem(LAST_READ_KEY, String(latest.id))
            setLastRead(latest.id)
        }
        setOpenItem(null)
    }

    return (
        <>
            <WorldMap sceneRef={sceneRef} companions={companions} hasUnread={hasUnread} onOpen={setOpenItem} onPlaceChange={setPlace} />

            <div className="hud top">
                <p className="pixel-box place" aria-live="polite">
                    <strong>{place?.name ?? "Out at sea"}</strong>
                    {place && (
                        <span>
                            {worldClock().toLocaleTimeString("en-GB", { timeZone: place.timeZone, hour: "2-digit", minute: "2-digit" })}
                        </span>
                    )}
                </p>
                <div className="shortcuts">
                    <button className="pixel-button" onClick={() => setOpenItem("chat")}>
                        {hasUnread ? "Letters •" : "Letters"}
                    </button>
                    <button className="pixel-button" onClick={() => setOpenItem("albums")}>
                        Albums
                    </button>
                    <button className="pixel-button" onClick={() => setOpenItem("wishes")}>
                        Bucket list
                    </button>
                    <button className="pixel-button" onClick={logout}>
                        Log out
                    </button>
                </div>
            </div>

            {openItem === "chat" && <ChatPanel onClose={close} />}
            {openItem === "albums" && <AlbumsPanel onClose={close} />}
            {openItem === "wishes" && <WishesPanel onClose={close} />}
        </>
    )
}
