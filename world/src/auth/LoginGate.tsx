import { lazy, Suspense } from "react"
import { RealtimeProvider } from "../realtime/RealtimeProvider"
import { useAuth } from "./AuthContext"
import { LoginForm } from "./LoginForm"

// Loaded after login only: visitors do not download the map
const Home = lazy(() => import("../Home"))

export function LoginGate() {
    const { token } = useAuth()
    if (!token) return <LoginForm />
    return (
        <RealtimeProvider token={token}>
            <Suspense fallback={<p className="loading">The world is waking up…</p>}>
                <Home />
            </Suspense>
        </RealtimeProvider>
    )
}
