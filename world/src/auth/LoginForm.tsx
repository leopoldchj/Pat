import { useMemo, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { dressForChristmas } from "../world/art/christmas"
import { brownBear, creamBear, whiteLamb } from "../world/art/critters"
import { worldClock } from "../world/clock"
import { isChristmasSeason } from "../world/season"
import { useAuth } from "./AuthContext"
import { LoginScenery } from "./LoginScenery"

export function LoginForm() {
    const { login } = useAuth()
    const [isTypingPassword, setIsTypingPassword] = useState(false)
    const isChristmas = isChristmasSeason(worldClock())
    const friends = useMemo(
        () =>
            [brownBear(), whiteLamb(), creamBear()]
                .map((friend) => (isChristmas ? dressForChristmas(friend) : friend))
                .map(({ awake, asleep }) => ({ awake: awake.toDataURL(), asleep: asleep.toDataURL(), width: awake.width, height: awake.height })),
        [isChristmas]
    )
    const submission = useMutation({
        mutationFn: (form: FormData) => login(String(form.get("username")), String(form.get("password"))),
    })
    const isRefused = isAxiosError(submission.error) && submission.error.response?.status === 401

    return (
        <main className="login">
            <LoginScenery isChristmas={isChristmas} />
            <div className="login-card">
                {/* The three friends close their eyes while the password is typed */}
                <div className="friends" aria-hidden="true">
                    {friends.map(({ awake, asleep, width, height }, index) => (
                        <img key={index} src={isTypingPassword ? asleep : awake} width={width * 4} height={height * 4} alt="" />
                    ))}
                </div>
                <form
                    className="pixel-box login-form"
                    onSubmit={(event) => {
                        event.preventDefault()
                        submission.mutate(new FormData(event.currentTarget))
                    }}
                >
                    <h1>Our own world</h1>
                    <p className="hint">{isTypingPassword ? "Promis, on ne regarde pas !" : "Qui est là ?"}</p>
                    <label>
                        Username
                        <input name="username" autoComplete="username" autoCapitalize="none" required autoFocus />
                    </label>
                    <label>
                        Password
                        <input
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            onFocus={() => setIsTypingPassword(true)}
                            onBlur={() => setIsTypingPassword(false)}
                        />
                    </label>
                    {submission.isError && (
                        <p role="alert" className="error">
                            {isRefused
                                ? "Wrong username or password."
                                : "The server is not answering. Try again in a moment."}
                        </p>
                    )}
                    <button className="pixel-button primary" disabled={submission.isPending}>
                        {submission.isPending ? "Opening the door…" : "Come in"}
                    </button>
                </form>
            </div>
        </main>
    )
}
