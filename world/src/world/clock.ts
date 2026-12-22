/** `?heure=22` and `?jour=2027-01-20` preview another moment, in development only. */
function readClock(): () => Date {
    if (!import.meta.env.DEV) return () => new Date()
    const search = new URLSearchParams(window.location.search)
    const start = new Date()
    const preview = new Date(start)
    const day = search.get("jour")
    if (day) {
        const [year, month, date] = day.split("-").map(Number)
        preview.setFullYear(year, month - 1, date)
    }
    const hour = search.get("heure")
    if (hour) {
        const parisHour = Number(start.toLocaleString("en-GB", { timeZone: "Europe/Paris", hour: "2-digit" }))
        preview.setTime(preview.getTime() + (Number(hour) - parisHour) * 3_600_000)
    }
    const offset = preview.getTime() - start.getTime()
    return () => new Date(Date.now() + offset)
}

export const worldClock = readClock()
