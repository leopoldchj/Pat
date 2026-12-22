import type { Companion } from "./Companions"

const isAurianne = ({ name }: Companion) => name.toLowerCase().startsWith("auri")

/** Léo first, Aurianne second: each keeps their own character, whoever is looking. */
export function inSceneOrder([me, partner]: [Companion, Companion]): [Companion, Companion] {
    return isAurianne(me) ? [partner, me] : [me, partner]
}

export const displayName = (username = "") => username.charAt(0).toUpperCase() + username.slice(1)
