/** Every year from 1 December until 14 January included: the theme is gone on the 15th. */
export function isChristmasSeason(date: Date): boolean {
    const [month, day] = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", month: "numeric", day: "numeric" })
        .format(date)
        .split("/")
        .map(Number)
    return month === 12 || (month === 1 && day < 15)
}
