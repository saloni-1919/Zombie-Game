
const $ = id => document.getElementById(id);
const arena = $('arena');

const levels = {
    easy: {
        spawn: 1.8,
        speed: 0.19,
        lives: 5
    },
    medium: {
        spawn: 1.4,
        speed: 0.25,
        lives: 3
    },
    hard: {
        spawn: 1,
        speed: 0.33,
        lives: 2
    }
};

const images = [
    'zombie-1.png',
    'zombie-2.png',
    'zombie-4.png',
    'zombie-5.png',
    'zombie-6.png'
];

function read(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {}
}

const params = new URLSearchParams(location.search);
const settings = read('zombie.settings', {});

const mode =
    (params.get('mode') || settings?.mode) === 'endless'
        ? 'endless'
        : 'timed';

const requested =
    params.get('difficulty') || settings?.difficulty;

const difficulty = Object.hasOwn(levels, requested)
    ? requested
    : 'medium';

const level = levels[difficulty];

const music = new Audio('assets/bgm.mp3');
const sound = new Audio('assets/shotgun.wav');

music.loop = true;
music.volume = 0.35;
sound.volume = 0.55;

let musicOn = read('zombie.music', true) !== false;
let soundOn = read('zombie.sound', true) !== false;

let state = 'ready';
let lives = level.lives;
let score = 0;
let hits = 0;
let shots = 0;
let escaped = 0;
let combo = 0;
let bestCombo = 0;
let elapsed = 0;
let spawnClock = 0;
let last = null;
let frame = 0;

const zombies = new Set();

function play(audio) {
    audio.play().catch(() => {});
}

function shot() {
    if (soundOn) {
        sound.currentTime = 0;
        play(sound);
    }
}

function accuracy() {
    return shots
        ? Math.round(hits / shots * 100)
        : 0;
}

function hud() {
    $('score').textContent = score;

    $('timer').textContent = mode === 'timed'
        ? Math.max(0, Math.ceil(60 - elapsed))
        : Math.floor(elapsed);

    $('lives').textContent = lives;
    $('accuracy').textContent = accuracy() + '%';
    $('combo').textContent = combo;

    $('health-bar').style.width =
        (lives / level.lives * 100) + '%';
}

function audioControls() {
    const controls = [
        ['music', musicOn, 'Music'],
        ['sound', soundOn, 'SFX']
    ];

    for (const [id, on, label] of controls) {
        $(id).textContent =
            label + ': ' + (on ? 'On' : 'Off');

        $(id).setAttribute('aria-pressed', String(on));
    }
}

function place(z) {
    const w = arena.clientWidth;
    const h = arena.clientHeight;

    const x = z.lane * Math.max(0, w - z.size);
    const y = h - z.progress * (h + z.size);

    z.el.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;
}

function remove(z) {
    if (!zombies.delete(z)) return false;

    z.el.remove();

    return true;
}

function spawn() {
    if (zombies.size >= 16) return;

    const el = document.createElement('button');
    const img = document.createElement('img');

    el.type = 'button';
    el.className = 'zombie';
    el.setAttribute('aria-label', 'Eliminate zombie');

    img.src = 'assets/' +
        images[Math.floor(Math.random() * images.length)];

    img.alt = '';

    el.append(img);

    const size = Math.max(
        24,
        Math.min(
            105,
            arena.clientWidth * 0.22,
            arena.clientHeight * 0.35
        )
    );

    el.style.width = size + 'px';
    el.style.height = size + 'px';

    const z = {
        el,
        size,
        lane: Math.random(),
        progress: 0,
        speed: level.speed *
            (0.9 + Math.random() * 0.2) *
            (1 + Math.min(elapsed / 120, 1))
    };

    el.onclick = event => {
        event.stopPropagation();

        if (state !== 'running' || !remove(z)) return;

        shot();

        shots++;
        hits++;
        combo++;

        bestCombo = Math.max(bestCombo, combo);

        const multiplier = Math.min(
            5,
            1 + Math.floor((combo - 1) / 5)
        );

        score += 100 * multiplier;

        $('message').textContent = combo % 5 === 0
            ? `${combo} HIT COMBO!`
            : '';

        hud();
    };

    zombies.add(z);
    arena.append(el);

    place(z);
}

function finish(won) {
    if (state !== 'running') return;

    state = 'finished';

    cancelAnimationFrame(frame);
    music.pause();

    const result = {
        won,
        mode,
        difficulty,
        score,
        hits,
        shots,
        accuracy: accuracy(),
        escaped,
        bestCombo,
        duration: Math.floor(elapsed)
    };

    save('zombie.lastResult', result);

    const old = read('zombie.leaderboard', []);

    const records = (Array.isArray(old) ? old : [])
        .filter(r => r && Number.isFinite(r.score));

    records.push(result);
    records.sort((a, b) => b.score - a.score);

    save('zombie.leaderboard', records.slice(0, 50));

    const page = won ? 'win.html' : 'game-over.html';

    location.href =
        page + '?' + new URLSearchParams(result);
}

function loop(now) {
    if (state !== 'running') return;

    const dt = last === null
        ? 0
        : Math.min(0.1, Math.max(0, (now - last) / 1000));

    last = now;

    elapsed += dt;
    spawnClock += dt;

    if (mode === 'timed' && elapsed >= 60) {
        elapsed = 60;

        hud();
        finish(true);

        return;
    }

    for (const z of zombies) {
        z.progress += dt * z.speed;

        place(z);

        if (z.progress >= 1 && remove(z)) {
            escaped++;
            lives--;
            combo = 0;

            $('message').textContent =
                'Zombie escaped! Life lost.';

            hud();

            if (lives === 0) {
                finish(false);
                return;
            }
        }
    }

    const interval = Math.max(
        0.45,
        level.spawn / (1 + elapsed / 60)
    );

    if (spawnClock >= interval) {
        spawnClock = 0;
        spawn();
    }

    hud();

    frame = requestAnimationFrame(loop);
}

function start() {
    if (state !== 'ready' && state !== 'paused') return;

    if (arena.clientHeight < 80 || arena.clientWidth < 80) {
        $('overlay-message').textContent =
            'Arena too small. Enlarge the browser window and try again.';

        return;
    }

    const first = state === 'ready';

    state = 'running';
    last = null;

    $('overlay').hidden = true;

    if (first) spawn();

    if (musicOn) play(music);

    frame = requestAnimationFrame(loop);
}

function pause() {
    if (state !== 'running') return;

    state = 'paused';

    cancelAnimationFrame(frame);
    music.pause();

    $('overlay-title').textContent = 'Paused';

    $('overlay-message').textContent =
        'Your progress is preserved.';

    $('resume').textContent = 'Resume Survival';

    $('overlay').hidden = false;
}

arena.onclick = () => {
    if (state !== 'running') return;

    shot();

    shots++;
    combo = 0;

    hud();
};

$('resume').onclick = start;
$('pause').onclick = pause;

$('restart').onclick = () => {
    location.reload();
};

$('music').onclick = () => {
    musicOn = !musicOn;

    save('zombie.music', musicOn);

    if (musicOn && state === 'running') {
        play(music);
    } else {
        music.pause();
    }

    audioControls();
};

$('sound').onclick = () => {
    soundOn = !soundOn;

    save('zombie.sound', soundOn);

    if (!soundOn) sound.pause();

    audioControls();
};

document.addEventListener('keydown', event => {
    if (event.repeat) return;

    if (
        event.key === 'Escape' ||
        (
            event.code === 'Space' &&
            !event.target.closest('button, a, select, input')
        )
    ) {
        event.preventDefault();

        if (state === 'running') {
            pause();
        } else if (state === 'paused') {
            start();
        }
    }
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
});

$('difficulty-label').textContent =
    difficulty.toUpperCase() + ' · ' + mode.toUpperCase();

hud();
audioControls();
