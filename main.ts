namespace SpriteKind {
    export const Minion = SpriteKind.create()
    export const BossFire = SpriteKind.create()
    export const Platform = SpriteKind.create()
    export const PowerUp = SpriteKind.create()
}

scene.setBackgroundColor(15)
let bossHP = 600, bossMaxHP = 600, bossPhase = 1, fadeAlpha = 0
let playerDamage = 7, powerUpEndTime = 0, powerUpRespawnTime = 0, bossDashEnd = 0
let facingRight = true, bossFacingRight = false, invulnerable = false, bridgeDestroyed = false, cutsceneActive = true
let minionList: Sprite[] = [], minionHPList: number[] = [], minionSpeedList: number[] = [], platforms: Sprite[] = []

let bg = image.create(320, 120)
bg.fill(15); bg.fillRect(0, 18, 320, 10, 1)
for (let x = 0; x < 320; x += 8) bg.drawLine(x, 18, x, 28, 15)
bg.drawLine(0, 23, 320, 23, 15); bg.fillRect(0, 28, 12, 92, 1); bg.fillRect(308, 28, 12, 92, 1); bg.fillRect(284, 94, 24, 26, 1)
for (let y = 28; y < 120; y += 6) { bg.drawLine(0, y, 12, y, 15); bg.drawLine(308, y, 320, y, 15) }
bg.fillRect(12, 110, 272, 10, 2)
for (let lx = 12; lx < 284; lx += 6) bg.fillRect(lx, 108, 3, 2, 4)
scene.setBackgroundImage(bg)

let bridgeImg = image.create(272, 8)
bridgeImg.fill(13)
for (let bx = 0; bx < 272; bx += 4) bridgeImg.drawLine(bx, 0, bx, 8, 15)
bridgeImg.fillRect(0, 6, 272, 2, 2)
let bridgeSprite = sprites.create(bridgeImg, SpriteKind.Food)
bridgeSprite.setPosition(148, 98); bridgeSprite.setFlag(SpriteFlag.Ghost, true)

let platImg = image.create(44, 6)
platImg.fill(1); platImg.drawRect(0, 0, 44, 6, 13)
for (let px = 4; px < 44; px += 8) platImg.drawLine(px, 0, px, 6, 15)
function addPlatform(x: number, y: number) {
    let p = sprites.create(platImg, SpriteKind.Platform)
    p.setPosition(x, y); p.setFlag(SpriteFlag.Ghost, true); platforms.push(p)
}
addPlatform(75, 64); addPlatform(155, 50); addPlatform(235, 64)

let starImg = img`
    . . . . 5 . . . .
    . . . 5 5 5 . . .
    5 5 5 5 4 5 5 5 5
    . 5 5 4 5 4 5 5 .
    . . 5 5 5 5 5 . .
    . 5 5 5 . 5 5 5 .
    5 5 . . . . . 5 5
`
let powerStar = sprites.create(starImg, SpriteKind.PowerUp)
powerStar.setPosition(155, 39)
powerStar.startEffect(effects.starField)

let axe = sprites.create(img`
    . . 4 4 . . 4 4 .
    . 4 4 4 4 4 4 4 4
    . 4 4 4 d d 4 4 4
    . . 4 4 d d 4 4 .
    . . . . d d . . .
    . . . . d d . . .
`, SpriteKind.Food)
axe.setPosition(296, 86); axe.setFlag(SpriteFlag.Invisible, true)

let playerShotImg = img`
    . 5 5 .
    5 4 4 5
    5 4 4 5
    . 5 5 .
`
let bossFireImg = img`
    . . 2 2 2 .
    . 2 4 5 4 2
    2 4 5 5 4 2
    . 2 4 5 4 2
    . . 2 2 2 .
`
let hammerImg = img`
    . 1 1 1 .
    1 1 1 1 1
    . 1 d 1 .
    . . d . .
`
let minionImg = img`
    . . . d d d d . . .
    . . d d d d d d . .
    . d 1 2 d d 2 1 d .
    d d 1 f d d f 1 d d
    d d d d d d d d d d
    . d d f f f f d d .
    . . . 4 4 4 4 . . .
    . . f f . . f f . .
`
let playerRightImg = img`
    . . . . 2 2 2 2 2 . . . . . . .
    . . . 2 2 2 2 2 2 2 2 . . . . .
    . . . d d d 4 4 d 4 . . . . . .
    . . d 4 d 4 4 4 d 4 4 . . . . .
    . . d 4 d d 4 4 4 d 4 4 . . . .
    . . d d 4 4 4 4 d d d . . . . .
    . . . . 4 4 4 4 4 4 . . . . . .
    . . 2 2 8 2 2 2 8 2 . . . . . .
    . 2 2 2 8 2 2 2 8 2 2 2 . . . .
    . 4 4 8 8 8 8 8 8 8 4 4 . . . .
    . 4 4 8 5 8 8 8 5 8 4 4 . . . .
    . . . 8 8 8 8 8 8 8 . . . . . .
    . . . 8 8 8 . 8 8 8 . . . . . .
    . . d d d . . . d d d . . . . .
    . d d d d . . . d d d d . . . .
`
let playerLeftImg = playerRightImg.clone(); playerLeftImg.flipX()

let peachStandImg = img`
    . . . . . 5 . 5 . . . . .
    . . . . 5 5 5 5 5 . . . .
    . . . 5 5 4 4 4 5 5 . . .
    . . 5 5 4 f 4 f 4 5 5 . .
    . . 5 5 4 4 3 4 4 5 5 . .
    . . 5 5 . 4 4 4 . 5 5 . .
    . . . . 3 3 8 3 3 . . . .
    . . . 4 3 3 3 3 3 4 . . .
    . . . 4 . 3 3 3 . 4 . . .
    . . . . 3 3 3 3 3 . . . .
    . . . 3 3 3 3 3 3 3 . . .
    . . 3 3 3 3 3 3 3 3 3 . .
    . 3 3 3 3 3 3 3 3 3 3 3 .
    . 3 3 3 3 3 3 3 3 3 3 3 .
    . . 1 1 1 1 1 1 1 1 1 . .
`
let peachWaveImg = img`
    . . . . . 5 . 5 . . . . .
    . . . . 5 5 5 5 5 . . . .
    . . . 5 5 4 4 4 5 5 . 4 4
    . . 5 5 4 f 4 f 4 5 5 4 4
    . . 5 5 4 4 3 4 4 5 5 3 .
    . . 5 5 . 4 4 4 . 5 3 . .
    . . . . 3 3 8 3 3 3 . . .
    . . . 4 3 3 3 3 3 . . . .
    . . . 4 . 3 3 3 . . . . .
    . . . . 3 3 3 3 3 . . . .
    . . . 3 3 3 3 3 3 3 . . .
    . . 3 3 3 3 3 3 3 3 3 . .
    . 3 3 3 3 3 3 3 3 3 3 3 .
    . 3 3 3 3 3 3 3 3 3 3 3 .
    . . 1 1 1 1 1 1 1 1 1 . .
`

let hero = sprites.create(playerRightImg, SpriteKind.Player)
hero.setPosition(24, 86); hero.ay = 0
info.setLife(10)

let bossLeftImg = img`
    . . . . . . 1 1 . . 2 2 2 . . . . . . . . . . .
    . . . . . 1 1 7 7 2 2 2 2 2 . . . . . . . . . .
    . . . . 7 7 7 7 7 7 7 7 7 . . . . . . . . . . .
    . . . 7 7 1 2 7 7 7 7 7 7 1 1 . . . . . . . . .
    . . 7 7 7 1 f 7 7 7 7 7 7 7 1 1 . . . . . . . .
    . 4 4 4 4 4 4 7 7 7 7 7 7 7 7 7 . . . . . . . .
    4 4 1 4 1 4 4 4 7 7 7 7 7 7 7 7 1 1 . . . . . .
    4 4 4 4 4 4 4 4 5 5 7 7 7 7 7 7 7 1 1 . . . . .
    . 4 1 4 1 4 4 5 5 5 5 7 7 7 7 7 7 7 7 . . . . .
    . . 4 4 4 4 5 5 4 5 5 7 7 7 7 7 7 7 7 1 1 . . .
    . . . . 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 7 1 1 . .
    . . 7 7 7 5 5 5 4 5 5 5 7 7 7 7 7 7 7 7 7 . . .
    . 7 7 1 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 7 7 1 1 .
    7 7 1 1 5 5 5 5 4 5 5 5 7 7 7 7 7 7 7 7 7 7 1 1
    . 7 7 7 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 7 7 7 . .
    . . . . 5 5 5 5 4 5 5 5 7 7 7 7 7 7 7 7 7 1 1 .
    . . . . 5 5 5 5 5 5 5 5 7 7 7 7 7 7 7 7 7 7 . .
    . . . . . 5 5 5 5 5 5 7 7 7 7 7 7 7 7 7 . . . .
    . . . . . 7 7 7 7 . . 7 7 7 7 7 7 7 . . . . . .
    . . . . 7 7 7 7 . . . 7 7 7 7 . . . . . . . . .
    . . . 7 7 7 7 . . . . 7 7 7 7 . . . . . . . . .
    . . 1 1 7 7 7 . . . 1 1 7 7 7 . . . . . . . . .
    . 1 1 7 7 7 7 . . 1 1 7 7 7 7 . . . . . . . . .
`
let bossRightImg = bossLeftImg.clone(); bossRightImg.flipX()

let boss = sprites.create(bossLeftImg, SpriteKind.Enemy)
boss.setPosition(145, 83); boss.ay = 0
function runIntroCutscene() {
    cutsceneActive = true
    controller.moveSprite(hero, 0, 0)
    scene.centerCameraAt(92, 60)

    let introPeach = sprites.create(peachWaveImg, SpriteKind.Food)
    introPeach.setPosition(116, 86); introPeach.setFlag(SpriteFlag.Ghost, true)
    introPeach.sayText("HELP MARIO!", 1800)
    music.playMelody("E4 D4 C4 B3 A3 G3 F3 E3", 160)

    for (let step = 0; step < 22; step++) {
        hero.x += 2
        hero.y = 86 - (step % 2) * 2
        introPeach.y = 86 - ((step + 1) % 2) * 3
        pause(45)
    }
    hero.y = 86
    introPeach.y = 86

    hero.sayText("?!", 800)
    boss.sayText("*CHOMP! *GULP!*", 1400)
    music.powerDown.play()

    for (let bStep = 0; bStep < 6; bStep++) {
        boss.x -= 2
        boss.y = 83 - (bStep % 2) * 2
        pause(40)
    }
    boss.y = 83

    for (let i = 1; i <= 15; i++) {
        let t = i / 15
        introPeach.x = 116 + (boss.x - 116) * t
        introPeach.y = 86 - Math.sin(t * Math.PI) * 16
        pause(35)
    }
    introPeach.destroy(effects.rings, 300)
    scene.cameraShake(4, 300)
    music.bigCrash.play()
    pause(600)

    music.playMelody("C4 E4 G4 C5 G4 C5 - -", 180)
    hero.sayText("I will get her back!", 1800)
    for (let j = 0; j < 2; j++) {
        hero.y = 78; pause(140)
        hero.y = 86; pause(140)
    }
    pause(900)

    game.showLongText("STAR POWER-UP:\nJump to the highest middle platform to grab the Star! It boosts your shots to 20 DAMAGE for 10 seconds (respawns 15s later).", DialogLayout.Center)
    game.showLongText("HOW TO PLAY:\n- LEFT / RIGHT: Move\n- UP: Jump on platforms\n- DOWN: Drop down\n- A: Shoot\nDefeat Bowser's minions to break his shield, or grab the Axe in Phase 3!", DialogLayout.Center)

    hero.setPosition(36, 86)
    boss.setPosition(240, 83)
    hero.ay = 500
    boss.ay = 500
    scene.cameraFollowSprite(hero)
    controller.moveSprite(hero, 110, 0)
    cutsceneActive = false
}

function isGrounded(s: Sprite, floorY: number): boolean {
    if (s.y >= floorY - 1) return true
    for (let p of platforms) {
        if (Math.abs(s.x - p.x) <= 24 && Math.abs(s.bottom - p.top) <= 3) return true
    }
    return false
}

controller.left.onEvent(ControllerButtonEvent.Pressed, function () { if (!cutsceneActive) { facingRight = false; hero.setImage(playerLeftImg) } })
controller.right.onEvent(ControllerButtonEvent.Pressed, function () { if (!cutsceneActive) { facingRight = true; hero.setImage(playerRightImg) } })
controller.up.onEvent(ControllerButtonEvent.Pressed, function () { if (!cutsceneActive && isGrounded(hero, 86)) hero.vy = -225 })
controller.down.onEvent(ControllerButtonEvent.Pressed, function () { if (!cutsceneActive && hero.y < 85) hero.y += 4 })
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (cutsceneActive) return
    let b = sprites.create(playerShotImg, SpriteKind.Projectile)
    b.setPosition(facingRight ? hero.x + 8 : hero.x - 8, hero.y)
    b.vx = facingRight ? 200 : -200; b.setFlag(SpriteFlag.AutoDestroy, false)
    if (playerDamage >= 20) b.startEffect(effects.fire, 200)
})

function spawnMinion(offsetX: number, moveSpeed: number) {
    let m = sprites.create(minionImg, SpriteKind.Minion)
    m.setPosition(Math.constrain(boss.x + offsetX, 28, 275), 88); m.ay = 500
    minionList.push(m); minionHPList.push(12); minionSpeedList.push(moveSpeed)
}

function triggerEndingCutscene(spawnX: number) {
    if (cutsceneActive) return
    cutsceneActive = true; controller.moveSprite(hero, 0, 0); hero.vx = 0
    sprites.destroyAllSpritesOfKind(SpriteKind.BossFire); sprites.destroyAllSpritesOfKind(SpriteKind.Projectile)
    for (let m of minionList) m.destroy()
    minionList = []
    if (bridgeDestroyed && hero.x < 284) hero.setPosition(288, 86)

    music.playMelody("G4 C5 E5 G5 E5 G5 - -", 180)
    let peach = sprites.create(peachStandImg, SpriteKind.Food)
    peach.setPosition(Math.constrain(spawnX, 30, 290), 86); peach.setFlag(SpriteFlag.Ghost, true)
    peach.startEffect(effects.hearts, 1200); pause(700)

    facingRight = peach.x >= hero.x
    hero.setImage(facingRight ? playerRightImg : playerLeftImg)

    let targetX = hero.x + (peach.x < hero.x ? -8 : 8), startX = peach.x
    for (let i = 1; i <= 20; i++) {
        let t = i / 20
        peach.x = startX + (targetX - startX) * t; peach.y = 86 - Math.sin(t * Math.PI) * 28; pause(25)
    }
    peach.setPosition(targetX, 85); peach.startEffect(effects.hearts, 2000)
    hero.sayText("*smooch!*", 1200); music.baDing.play(); pause(1000)

    peach.x = hero.x + (peach.x < hero.x ? -16 : 16); peach.y = 86; peach.setImage(peachStandImg)
    pause(400)

    music.playMelody("C5 E5 G5 A5 G5 E5 C5 D5 E5 G5 E5 C5", 150)

    for (let cycle = 0; cycle < 6; cycle++) {
        hero.vy = -145; peach.setImage(peachWaveImg); fadeAlpha += 1; pause(250)
        peach.setImage(peachStandImg); fadeAlpha += 1; pause(250)
    }
    fadeAlpha = 12; pause(400); game.over(true)
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.PowerUp, function (p, star) {
    if (cutsceneActive) return
    star.destroy(effects.confetti, 300)
    playerDamage = 20
    powerUpEndTime = game.runtime() + 10000
    powerUpRespawnTime = 0
    hero.sayText("20 DMG POWER!", 1200)
    hero.startEffect(effects.fire, 10000)
    music.powerUp.play()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (p, item) {
    if (item == axe && bossPhase == 3 && !bridgeDestroyed && !cutsceneActive) {
        bridgeDestroyed = true; axe.destroy(); let fallX = boss.x
        bridgeSprite.destroy(effects.disintegrate, 500); scene.cameraShake(5, 500)
        boss.vx = 0; boss.vy = 60; pause(800); boss.destroy(effects.fire, 500)
        triggerEndingCutscene(fallX)
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (proj, target) {
    proj.destroy()
    if (cutsceneActive) return
    if (minionList.length > 0) { boss.sayText("Defeat minions!", 500); return }
    bossHP -= playerDamage; scene.cameraShake(2, 100)
    if (bossHP <= 400 && bossPhase == 1) {
        bossPhase = 2; boss.sayText("PHASE 2!", 1500)
        spawnMinion(-70, 38); spawnMinion(-25, 50); spawnMinion(25, 62); spawnMinion(70, 72)
    }
    if (bossHP <= 200 && bossPhase == 2) {
        bossPhase = 3; axe.setFlag(SpriteFlag.Invisible, false); boss.sayText("FINAL WAVE!", 1500)
        spawnMinion(-80, 44); spawnMinion(-45, 56); spawnMinion(-15, 66); spawnMinion(15, 72); spawnMinion(45, 78); spawnMinion(80, 84)
    }
    if (bossHP <= 0) {
        let fallX = boss.x; boss.destroy(effects.fire, 800); pause(800); triggerEndingCutscene(fallX)
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Minion, function (proj, minion) {
    proj.destroy()
    let idx = minionList.indexOf(minion)
    if (idx >= 0) {
        minionHPList[idx] -= playerDamage; minion.vy = -70
        if (minionHPList[idx] <= 0) {
            minion.destroy(effects.disintegrate, 200)
            minionList.removeAt(idx); minionHPList.removeAt(idx); minionSpeedList.removeAt(idx)
        }
    }
})

function damagePlayer() {
    if (!invulnerable && !cutsceneActive) {
        info.changeLifeBy(-1); invulnerable = true; scene.cameraShake(4, 200); pause(1000); invulnerable = false
    }
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (p, e) { damagePlayer() })
sprites.onOverlap(SpriteKind.Player, SpriteKind.Minion, function (p, m) { damagePlayer() })
sprites.onOverlap(SpriteKind.Player, SpriteKind.BossFire, function (p, f) { f.destroy(); damagePlayer() })

game.onUpdate(function () {
    if (playerDamage == 20 && game.runtime() >= powerUpEndTime) {
        playerDamage = 7
        powerUpRespawnTime = game.runtime() + 15000
        effects.clearParticles(hero)
        hero.sayText("Power wore off", 800)
    }
    if (!cutsceneActive && playerDamage == 7 && sprites.allOfKind(SpriteKind.PowerUp).length == 0 && powerUpRespawnTime > 0 && game.runtime() >= powerUpRespawnTime) {
        powerUpRespawnTime = 0
        let newStar = sprites.create(starImg, SpriteKind.PowerUp)
        newStar.setPosition(155, 39)
        newStar.startEffect(effects.starField)
    }
    if (!cutsceneActive) {
        if (controller.left.isPressed() && facingRight) { facingRight = false; hero.setImage(playerLeftImg) }
        if (controller.right.isPressed() && !facingRight) { facingRight = true; hero.setImage(playerRightImg) }
    }
    hero.x = Math.constrain(hero.x, 18, 300)
    if (hero.vy >= 0 && !controller.down.isPressed()) {
        for (let p of platforms) {
            if (Math.abs(hero.x - p.x) <= 23 && hero.bottom >= p.top && hero.bottom <= p.top + 8) { hero.bottom = p.top; hero.vy = 0 }
        }
    }
    if (hero.y >= 86) { hero.y = 86; hero.vy = 0 }
    for (let proj of sprites.allOfKind(SpriteKind.Projectile)) {
        if (proj.x < 12 || proj.x > 308) proj.destroy()
    }
    if (!bridgeDestroyed && !cutsceneActive) {
        boss.x = Math.constrain(boss.x, 24, 276)
        let isDashing = game.runtime() < bossDashEnd
        if (!isDashing) {
            bossFacingRight = boss.x < hero.x
            boss.setImage(bossFacingRight ? bossRightImg : bossLeftImg)
            let bossSpeed = 35 + (bossPhase * 12)
            boss.vx = Math.abs(boss.x - hero.x) > 8 ? (bossFacingRight ? bossSpeed : -bossSpeed) : 0
        } else {
            boss.vx = bossFacingRight ? 135 : -135
        }
        if (boss.vy >= 0 && hero.y <= boss.y + 8) {
            for (let p of platforms) {
                if (Math.abs(boss.x - p.x) <= 23 && boss.bottom >= p.top && boss.bottom <= p.top + 8) { boss.bottom = p.top; boss.vy = 0 }
            }
        }
        if (boss.y >= 83) { boss.y = 83; boss.vy = 0 }
        if (isGrounded(boss, 83) && !isDashing) {
            if (hero.y < boss.y - 8 && Math.percentChance(15)) boss.vy = -240
            else if (Math.percentChance(3)) boss.vy = -210
        }
    }
    for (let i = 0; i < minionList.length; i++) {
        let m = minionList[i]; let spd = minionSpeedList[i]
        m.x = Math.constrain(m.x, 18, 300)
        if (m.vy >= 0 && hero.y <= m.y + 8) {
            for (let p of platforms) {
                if (Math.abs(m.x - p.x) <= 23 && m.bottom >= p.top && m.bottom <= p.top + 8) { m.bottom = p.top; m.vy = 0 }
            }
        }
        if (m.y >= 88) { m.y = 88; m.vy = 0 }
        m.vx = m.x < hero.x ? spd : -spd
        if (isGrounded(m, 88)) {
            if (hero.y < m.y - 8 && Math.percentChance(12)) m.vy = -225
            else if (spd > 55 && Math.percentChance(3)) m.vy = -185
        }
        for (let j = i + 1; j < minionList.length; j++) {
            let m2 = minionList[j]
            if (Math.abs(m.x - m2.x) < 14) { if (m.x <= m2.x) { m.x -= 1; m2.x += 1 } else { m.x += 1; m2.x -= 1 } }
        }
    }
})

// Bowser's 6-move attack rotation (scales with bossPhase)
game.onUpdateInterval(1500, function () {
    if (cutsceneActive || bridgeDestroyed || bossHP <= 0) return
    let dir = bossFacingRight ? 1 : -1
    let moveRoll = Math.randomRange(1, 12)

    if (bossPhase == 3 && moveRoll <= 2) {
        boss.sayText("SHOCKWAVE!", 800)
        scene.cameraShake(4, 250)
        music.knock.play()
        let waveL = sprites.create(bossFireImg, SpriteKind.BossFire)
        waveL.setPosition(boss.x - 10, 88); waveL.vx = -135; waveL.setFlag(SpriteFlag.AutoDestroy, false)
        let waveR = sprites.create(bossFireImg, SpriteKind.BossFire)
        waveR.setPosition(boss.x + 10, 88); waveR.vx = 135; waveR.setFlag(SpriteFlag.AutoDestroy, false)
    } else if (bossPhase >= 2 && moveRoll <= 4) {
        boss.sayText("CHARGE!", 700)
        bossDashEnd = game.runtime() + 700
        boss.startEffect(effects.fire, 700)
        music.zapped.play()
    } else if (bossPhase >= 2 && moveRoll <= 6) {
        boss.sayText("HAMMER RAIN!", 700)
        for (let h = 0; h < 3; h++) {
            let vxSpeed = 45 + h * 40
            let rainHammer = sprites.create(hammerImg, SpriteKind.BossFire)
            rainHammer.setPosition(boss.x + dir * 10, boss.y - 8)
            rainHammer.vx = dir * vxSpeed; rainHammer.vy = -170; rainHammer.ay = 260
        }
    } else if (bossPhase >= 2 && moveRoll <= 8) {
        for (let s = 0; s < 3; s++) {
            let vyOffset = -42 + s * 42
            let spreadFire = sprites.create(bossFireImg, SpriteKind.BossFire)
            spreadFire.setPosition(boss.x + dir * 12, boss.y + 2)
            spreadFire.vx = dir * 105; spreadFire.vy = vyOffset; spreadFire.setFlag(SpriteFlag.AutoDestroy, false)
        }
    } else if (moveRoll <= 10) {
        let hammer = sprites.create(hammerImg, SpriteKind.BossFire)
        hammer.setPosition(boss.x + dir * 10, boss.y - 6)
        hammer.vx = dir * 80; hammer.vy = -150; hammer.ay = 260
    } else {
        let fire = sprites.create(bossFireImg, SpriteKind.BossFire)
        fire.setPosition(boss.x + dir * 12, boss.y + 2)
        fire.vx = dir * 120; fire.setFlag(SpriteFlag.AutoDestroy, false)
    }
})

game.onUpdateInterval(5500, function () {
    if (cutsceneActive || bridgeDestroyed || bossHP <= 0) return
    let spawnChance = bossPhase == 1 ? 15 : (bossPhase == 2 ? 40 : 65)
    let maxActive = bossPhase + 2
    if (minionList.length < maxActive && Math.percentChance(spawnChance)) {
        let count = bossPhase == 3 ? Math.randomRange(1, 2) : 1
        boss.sayText("GET HIM!", 700)
        for (let n = 0; n < count; n++) {
            let randOffset = Math.randomRange(-90, 90)
            let randSpeed = Math.randomRange(40 + bossPhase * 8, 60 + bossPhase * 10)
            spawnMinion(randOffset, randSpeed)
        }
    }
})

game.onPaint(function () {
    if (cutsceneActive) {
        if (fadeAlpha >= 12) screen.fill(15)
        else if (fadeAlpha > 0) {
            let step = Math.max(1, 13 - fadeAlpha)
            for (let y = 0; y < 120; y += step) screen.drawLine(0, y, 160, y, 15)
            for (let x = 0; x < 160; x += step) screen.drawLine(x, 0, x, 120, 15)
        }
        return
    }
    screen.print("BOSS: " + Math.max(0, bossHP), 5, 4, 1)
    let barWidth = Math.max(0, Math.floor((bossHP / bossMaxHP) * 80))
    screen.fillRect(65, 4, 80, 6, 15)
    screen.fillRect(65, 4, barWidth, 6, 2)
    if (playerDamage == 20) {
        let secsLeft = Math.max(1, Math.ceil((powerUpEndTime - game.runtime()) / 1000))
        screen.print("20 DMG: " + secsLeft + "s", 5, 14, 5)
    }
})

runIntroCutscene()
