import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import axios, { HttpStatusCode, type AxiosInstance } from "axios"
import { useQueryClient } from "@tanstack/react-query"

// Same key as the current site, so that an open session is kept
const TOKEN_KEY = "token"

interface AuthContextType {
    token: string | null
    api: AxiosInstance
    login: (username: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext)
    if (!context) throw new Error("useAuth must be used within an AuthProvider")
    return context
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
    const queryClient = useQueryClient()

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem("refresh")
        queryClient.clear()
        setToken(null)
    }, [queryClient])

    const login = useCallback(async (username: string, password: string) => {
        const { data } = await axios.post<{ access: string; refresh: string }>("/api/token/", { username, password })
        localStorage.setItem(TOKEN_KEY, data.access)
        localStorage.setItem("refresh", data.refresh)
        setToken(data.access)
    }, [])

    const api = useMemo(() => {
        const instance = axios.create({ baseURL: "/api", headers: token ? { Authorization: `Bearer ${token}` } : {} })
        instance.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === HttpStatusCode.Unauthorized) logout()
                throw error
            }
        )
        return instance
    }, [token, logout])

    const value = useMemo(() => ({ token, api, login, logout }), [token, api, login, logout])
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
