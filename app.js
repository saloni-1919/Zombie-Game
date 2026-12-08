
const $ = id => document.getElementById(id);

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

const settings = read('zombie.settings', {});

if ($('setup')) {
    $('mode').value = settings?.mode === 'endless'
        ? 'endless'
        : 'timed';

    $('difficulty').value =
        ['easy', 'medium', 'hard'].includes(settings?.difficulty)
            ? settings.difficulty
            : 'medium';

    function leaderboard() {
        const el = $('leaderboard');

        const records = read('zombie.leaderboard', []);

        const rows = (Array.isArray(records) ? records : [])
            .filter(record =>
                record &&
                record.mode === $('mode').value &&
                record.difficulty === $('difficulty').value &&
                Number.isFinite(record.score)
            )
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);

        el.replaceChildren();

        if (!rows.length) {
            el.textContent = 'No scores yet.';
        }

        rows.forEach((record, index) => {
            const row = document.createElement('div');

            row.className = 'rank';

            row.textContent =
                `#${index + 1} — ${record.score} pts · ${record.duration}s`;

            el.append(row);
        });
    }

    $('setup').addEventListener('submit', event => {
        event.preventDefault();

        const config = {
            mode: $('mode').value,
            difficulty: $('difficulty').value
        };

        save('zombie.settings', config);

        location.href =
            'game.html?' + new URLSearchParams(config);
    });

    $('mode').onchange = leaderboard;
    $('difficulty').onchange = leaderboard;

    leaderboard();
}

if ($('result-stats')) {
    const query = new URLSearchParams(location.search);

    const result = query.has('score')
        ? Object.fromEntries(query)
        : read('zombie.lastResult', null);

    if (result) {
        const metrics = [
            ['Score', result.score],
            ['Eliminations', result.hits],
            ['Accuracy', `${result.accuracy}%`],
            ['Survival Time', `${result.duration}s`],
            ['Best Combo', result.bestCombo],
            ['Escaped Zombies', result.escaped]
        ];

        for (const [label, value] of metrics) {
            const card = document.createElement('div');
            const number = document.createElement('strong');

            card.textContent = label;
            number.textContent = value;

            card.append(number);
            $('result-stats').append(card);
        }

        $('retry').href = 'game.html?' +
            new URLSearchParams({
                mode: result.mode,
                difficulty: result.difficulty
            });
    } else {
        $('result-stats').textContent =
            'No game results available.';
    }
}
