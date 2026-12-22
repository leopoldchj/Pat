import type Phaser from "phaser"
import * as christmas from "./art/christmas"
import * as buildings from "./art/buildings"
import * as critters from "./art/critters"
import * as items from "./art/items"
import * as montreal from "./art/montreal"
import * as nature from "./art/nature"
import * as towns from "./art/towns"
import * as vehicles from "./art/vehicles"
import { Painter } from "./art/painter"
import { GARLANDS } from "./scenery"

function softGlow(): HTMLCanvasElement {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 32
    const context = canvas.getContext("2d")!
    // Concentric steps instead of a smooth gradient, to stay in the pixel art look
    for (const [radius, alpha] of [[16, 0.1], [12, 0.14], [8, 0.2], [4, 0.3]]) {
        context.fillStyle = `rgba(255,255,255,${alpha})`
        context.beginPath()
        context.arc(16, 16, radius, 0, Math.PI * 2)
        context.fill()
    }
    return canvas
}

function shadow(): HTMLCanvasElement {
    const canvas = document.createElement("canvas")
    canvas.width = 16
    canvas.height = 5
    const context = canvas.getContext("2d")!
    context.fillStyle = "#24304a"
    context.fillRect(3, 0, 10, 5)
    context.fillRect(1, 1, 14, 3)
    context.fillRect(0, 2, 16, 1)
    return canvas
}

function puff(): HTMLCanvasElement {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 5
    const context = canvas.getContext("2d")!
    context.fillStyle = "#ffffff"
    context.fillRect(1, 0, 3, 5)
    context.fillRect(0, 1, 5, 3)
    return canvas
}

export function registerTextures(textures: Phaser.Textures.TextureManager, terrain: HTMLCanvasElement, isChristmas: boolean): void {
    const mail = buildings.mailbox()
    const gull = critters.seagull()
    const [openWings, closedWings] = critters.butterfly()
    const drawings: Record<string, HTMLCanvasElement> = {
        terrain,
        ets: montreal.engineeringSchoolOfMontreal(),
        griffintownLofts: montreal.griffintownLofts(),
        cafeLali: montreal.cafeLali(),
        climbingGym: montreal.climbingGym(),
        cafeBrut: montreal.cafeBrut(),
        cafePhin: montreal.cafePhin(),
        jeanTalonMarket: montreal.jeanTalonMarket(),
        uqam: montreal.uqam(),
        sainteCatherine: montreal.sainteCatherineStreet(),
        mountRoyal: nature.mountRoyal(),
        royalCross: nature.royalCross(),
        triplex0: buildings.triplex(0),
        triplex1: buildings.triplex(1),
        triplex2: buildings.triplex(2),
        triplex3: buildings.triplex(3),
        biosphere: buildings.biosphere(),
        snowman: nature.snowman(),
        fournaise: buildings.maisonFournaise(),
        table: buildings.cafeTable(),
        easel: buildings.easel(),
        blanket: buildings.picnicBlanket(),
        lamp: buildings.streetLamp(false),
        lampSnow: buildings.streetLamp(true),
        castle: towns.compiegneCastle(),
        townHall: towns.compiegneTownHall(),
        school: towns.engineeringSchool(),
        laonHill: towns.laonHill(),
        mumsHouse: towns.mumsHouse(),
        alps: towns.alps(),
        oldTown: towns.mentonOldTown(),
        giantLemon: towns.giantLemon(),
        lemonTree0: towns.lemonTree(4),
        lemonTree1: towns.lemonTree(12),
        palm: towns.palmTree(),
        parasolRed: towns.beachParasol("#ef6b5e"),
        parasolBlue: towns.beachParasol("#4d9fc4"),
        parasolYellow: towns.beachParasol("#f7c03e"),
        lighthouse: towns.lighthouse(),
        beluga: towns.beluga(),
        sailboat0: towns.sailboat("#ef6b5e"),
        sailboat1: towns.sailboat("#f7c03e"),
        snowyMailbox: items.snowyMailbox(),
        photoBooth: items.photoBooth(),
        carrierPigeon: items.carrierPigeon(),
        noticeBoard: items.noticeBoard(),
        familyLetterbox: items.familyLetterbox(),
        memoryTrunk: items.memoryTrunk(),
        bottle: items.messageInABottle(),
        postcardRack: items.postcardRack(),
        wishBoard: items.wishBoard(),
        envelope: items.envelope(),
        willow: nature.weepingWillow(),
        tree0: nature.roundTree(3),
        tree1: nature.roundTree(11),
        blossom: nature.roundTree(8, true),
        poplar: nature.poplar(),
        bushPink: nature.bush("#f29ab0"),
        bushYellow: nature.bush("#ffe07a"),
        pine: nature.snowyPine(),
        smallPine: nature.snowyPine(40),
        bareTree: nature.bareTree(),
        floe0: nature.iceFloe(22),
        floe1: nature.iceFloe(14),
        rowingBoat: vehicles.rowingBoat(),
        cargo: vehicles.cargoShip(),
        train: vehicles.suburbanTrain(),
        airplane: vehicles.airplane(),
        mailboxQuiet: mail.quiet,
        mailboxWaiting: mail.waiting,
        camera: buildings.camera(),
        duck: critters.duck(),
        gullUp: gull.up,
        gullDown: gull.down,
        graySquirrel: critters.graySquirrel(),
        blackSquirrel: critters.blackSquirrel(),
        butterfly0: openWings,
        butterfly1: closedWings,
        firefly: new Painter(5, 5).rect(1, 0, 3, 5, "#ffe98a55").rect(0, 1, 5, 3, "#ffe98a55").rect(2, 2, 1, 1, "#fffbe0").canvas,
        petal: new Painter(3, 2).rect(0, 0, 2, 1, "#fde0e6").rect(1, 1, 2, 1, "#f6b7c6").canvas,
        glint: new Painter(5, 5).rect(2, 0, 1, 5, "#ffffff").rect(0, 2, 5, 1, "#ffffff").canvas,
        heart: critters.heart(),
        sleepLetter: critters.sleepLetter(),
        glow: softGlow(),
        shadow: shadow(),
        puff: puff(),
    }
    if (isChristmas) {
        drawings.christmasTree0 = christmas.christmasTree(false)
        drawings.christmasTree1 = christmas.christmasTree(true)
        drawings.sleigh = christmas.santaSleigh()
        for (const { width } of GARLANDS) {
            drawings[`garland${width}-0`] = christmas.garland(width, 0)
            drawings[`garland${width}-1`] = christmas.garland(width, 1)
        }
    }
    const characters = {
        lamb: critters.whiteLamb(),
        brownBear: critters.brownBear(),
        creamBear: critters.creamBear(),
        raccoon: critters.raccoon(),
        stag: critters.stag(),
        ox: critters.ox(),
        lemon: critters.lemon(),
        personInTuque: critters.personInTuque(),
        personInBeret: critters.personInBeret(),
    }
    for (const [name, character] of Object.entries(characters)) {
        const { awake, asleep } = isChristmas ? christmas.dressForChristmas(character) : character
        drawings[name] = awake
        drawings[`${name}Asleep`] = asleep
    }
    for (const [name, canvas] of Object.entries(drawings)) textures.addCanvas(name, canvas)
}
