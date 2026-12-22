import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import "@fontsource/jersey-10/400.css"
import "@fontsource/nunito/400.css"
import "@fontsource/nunito/700.css"
import { AuthProvider } from "./auth/AuthContext"
import { LoginGate } from "./auth/LoginGate"
import "./styles/main.css"

createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={new QueryClient()}>
        <AuthProvider>
            <LoginGate />
        </AuthProvider>
    </QueryClientProvider>
)
