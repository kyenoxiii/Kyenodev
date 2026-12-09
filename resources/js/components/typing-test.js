import '../../css/components/typing-test.css';

const modal = document.getElementById('kyeno-typing-modal');
const layout = document.querySelector('.layout');

if (modal) {
    const $ = (id) => modal.querySelector(`#typing-${id}`);
    const descriptions = {
        easy: 'Easy · common words and simple sentences. Scored in WPM.',
        medium: 'Medium · longer words, capitalization and punctuation. Scored in WPM.',
        hard: 'Hard · numbers, decimals, commas, dates, times, currency and percentages. Scored in NPM.',
    };
    const passages = {
        easy: [
            'The best way to learn something new is to practice a little every day. Small steps can lead to meaningful progress over time.',
            'A quiet morning gives you time to think, plan your day, and focus on the things that matter most.',
            'Good ideas become useful when we take action. Start with what you have and improve as you go.',
        ],
        medium: [
            'Creative work requires patience, curiosity, and a willingness to improve. Every small detail contributes to a stronger final result.',
            'Technology changes quickly, but clear thinking and consistent practice remain valuable skills in every field.',
            'A well-designed experience should feel simple to use, respond naturally, and help people accomplish their goals.',
        ],
        hard: [
            '2020-03-09 9,457,679 0463027 $7226.76 24.56 9666272 2025-04-08 €72,205 46.9% 2022-02-27 2,990,969 14:07 €66,599 52.0%',
            'Invoice #8042: $1,249.95 was paid on 2024-11-06 at 09:45. The balance is €320.50, or 18.75% of the original total.',
            'At 7:30, record 12,450 units; then subtract 2,075. The final amount is 10,375 (83.33%) before the 2025-01-15 deadline.',
        ],
    };
    const keys = [
        [
            { key: '`', shifted: '~' },
            { key: '1', shifted: '!' },
            { key: '2', shifted: '@' },
            { key: '3', shifted: '#' },
            { key: '4', shifted: '$' },
            { key: '5', shifted: '%' },
            { key: '6', shifted: '^' },
            { key: '7', shifted: '&' },
            { key: '8', shifted: '*' },
            { key: '9', shifted: '(' },
            { key: '0', shifted: ')' },
            { key: '-', shifted: '_' },
            { key: '=', shifted: '+' },
            { key: 'Backspace', width: 'wide' },
        ],
        [
            { key: 'Tab', width: 'wide' },
            ...'QWERTYUIOP'.split('').map((key) => ({ key })),
            { key: '[', shifted: '{' },
            { key: ']', shifted: '}' },
            { key: '\\', shifted: '|' },
        ],
        [
            { key: 'CapsLock', label: 'Caps Lock', width: 'wide' },
            ...'ASDFGHJKL'.split('').map((key) => ({ key })),
            { key: ';', shifted: ':' },
            { key: "'", shifted: '"' },
            { key: 'Enter', width: 'wide' },
        ],
        [
            { key: 'Shift', width: 'wide' },
            ...'ZXCVBNM'.split('').map((key) => ({ key })),
            { key: ',', shifted: '<' },
            { key: '.', shifted: '>' },
            { key: '/', shifted: '?' },
            { key: 'Shift', width: 'wide' },
        ],
        [{ key: 'Space', label: 'SPACE', width: 'space' }],
    ];

    let level = 'easy';
    let started = false;
    let finished = false;
    let startedAt = 0;
    let pausedAt = 0;
    let pausedMs = 0;
    let autoResetTimer = null;
    let typed = '';
    let target = '';
    let errors = 0;
    let correct = 0;
    let soundOn = false;
    let keystrokes = [];
    let audio = null;
    let keydownController = null;
    let previousFocus = null;
    let previousLayoutInert = false;
    const keyFlashTimeouts = new Set();
    const AUTO_RESET_DELAY = 5000;

    function choosePassage() {
        const list = passages[level];
        return list[Math.floor(Math.random() * list.length)];
    }

    function makeKeyboard() {
        const keyboard = $('keyboard');
        keyboard.replaceChildren();
        keys.forEach((row) => {
            const rowElement = document.createElement('div');
            rowElement.className = 'key-row';
            row.forEach((item) => {
                const keyElement = document.createElement('div');
                keyElement.className = `key${item.width ? ` ${item.width}` : ''}`;
                keyElement.dataset.key = item.key === 'Space' ? 'space' : item.key.toLowerCase();

                if (item.shifted) {
                    keyElement.dataset.shift = item.shifted;
                    const shiftedLabel = document.createElement('span');
                    shiftedLabel.className = 'shifted';
                    shiftedLabel.textContent = item.shifted;
                    keyElement.appendChild(shiftedLabel);
                }

                const label = document.createElement('span');
                label.textContent = item.label || item.key;
                keyElement.appendChild(label);
                rowElement.appendChild(keyElement);
            });
            keyboard.appendChild(rowElement);
        });
    }

    function updatePassage() {
        [...$('passage').children].forEach((span, index) => {
            span.className = index < typed.length
                ? (typed[index] === target[index] ? 'correct' : 'incorrect')
                : (index === typed.length ? 'current' : '');
        });

        const current = $('passage').children[typed.length];
        if (current) {
            const position = current.offsetTop - $('passage').offsetTop;
            $('passage').scrollTop = Math.max(0, position - 55);
        }

        $('hint').style.display = started ? 'none' : 'block';
    }

    function drawPassage() {
        $('passage').replaceChildren();
        [...target].forEach((character, index) => {
            const span = document.createElement('span');
            span.textContent = character;
            span.dataset.i = index;
            $('passage').appendChild(span);
        });
        updatePassage();
    }

    function metrics() {
        const now = pausedAt || Date.now();
        const elapsed = started ? Math.max(1, (now - startedAt - pausedMs) / 1000) : 1;
        const minutes = elapsed / 60;
        correct = [...typed].filter((character, index) => character === target[index]).length;
        errors = [...typed].filter((character, index) => character !== target[index]).length;
        const speed = Math.round((level === 'hard' ? correct : correct / 5) / minutes) || 0;
        const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
        const values = keystrokes.map((keystroke) => keystroke.speed);
        let consistency = '–';

        if (values.length > 2) {
            const average = values.reduce((sum, value) => sum + value, 0) / values.length;
            const variance = values.reduce((sum, value) => sum + (value - average) ** 2, 0) / values.length;
            consistency = `${Math.max(0, Math.round(100 - (Math.sqrt(variance) / (average || 1)) * 100))}%`;
        }

        $('speed').textContent = speed;
        $('accuracy').textContent = `${accuracy}%`;
        $('errors').textContent = errors;
        $('correct').textContent = correct;
        $('consistency').textContent = consistency;
        return { speed, accuracy, consistency, elapsed };
    }

    function start() {
        if (started || finished) return;
        started = true;
        startedAt = Date.now();
        pausedMs = 0;
        $('hint').style.display = 'none';
    }

    function beep() {
        if (!soundOn) return;

        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audio.createOscillator();
            const gain = audio.createGain();
            oscillator.frequency.value = level === 'hard' ? 650 : 520;
            gain.gain.value = 0.025;
            oscillator.connect(gain);
            gain.connect(audio.destination);
            oscillator.start();
            oscillator.stop(audio.currentTime + 0.045);
        } catch (error) {
            console.error('Typing Test sound could not be played.', error);
        }
    }

    function inputCharacter(character) {
        if (finished || typed.length >= target.length) return;
        if (!started) start();

        typed += character;
        const elapsed = Math.max(1, ((pausedAt || Date.now()) - startedAt - pausedMs) / 1000);
        keystrokes.push({ speed: typed.length / (elapsed / 60) });
        beep();
        updatePassage();
        if (character !== target[typed.length - 1]) {
            const passage = $('passage');
            passage.classList.remove('shake');
            void passage.offsetWidth;
            passage.classList.add('shake');
        }
        metrics();
        if (typed.length >= target.length) finish();
    }

    function bestStreak() {
        let bestRun = 0;
        let run = 0;
        [...typed].forEach((character, index) => {
            if (character === target[index]) {
                run += 1;
                bestRun = Math.max(bestRun, run);
            } else {
                run = 0;
            }
        });
        return bestRun;
    }

    function finish() {
        if (finished) return;
        finished = true;
        const result = metrics();
        const storageKey = `glasskey-best-${level}`;
        const previousBest = Number(window.localStorage.getItem(storageKey) || 0);
        const isBest = result.speed > previousBest && typed.length > 0;

        if (isBest) window.localStorage.setItem(storageKey, String(result.speed));
        $('result-level').textContent = `${level.toUpperCase()} · COMPLETED`;
        $('result-speed').textContent = result.speed;
        $('result-unit').textContent = level === 'hard' ? 'NPM' : 'WPM';
        $('personal-best').hidden = !isBest;
        $('summary').textContent = typed.length
            ? `You typed ${typed.length} characters with ${result.accuracy}% accuracy. ${isBest ? 'A new personal best — excellent work!' : 'Keep practicing to improve your score.'}`
            : 'No characters were typed. Give it another go.';
        $('summary').textContent += ' A new round will start automatically.';

        const items = [
            ['Accuracy', `${result.accuracy}%`],
            ['Consistency', result.consistency],
            ['Total errors', errors],
            ['Best streak', bestStreak()],
            ['Correct chars', correct],
            ['Incorrect chars', errors],
            ['Time taken', `${Math.round(result.elapsed)}s`],
            ['Speed', `${result.speed} ${level === 'hard' ? 'NPM' : 'WPM'}`],
        ];
        $('result-grid').innerHTML = items.map(([label, value]) => (
            `<div class="rbox"><span>${label}</span><b>${value}</b></div>`
        )).join('');
        $('ring-fill').style.strokeDashoffset = 327 - (Math.min(100, result.accuracy) / 100) * 327;
        modal.querySelector('[data-typing-test]').inert = true;
        $('results').hidden = false;
        $('close-results').focus();
        autoResetTimer = window.setTimeout(() => {
            if (!modal.hidden && $('restart-prompt').hidden) {
                reset();
                $('arena').focus({ preventScroll: true });
            }
        }, AUTO_RESET_DELAY);
    }

    function reset() {
        window.clearTimeout(autoResetTimer);
        autoResetTimer = null;
        started = false;
        finished = false;
        startedAt = 0;
        pausedAt = 0;
        pausedMs = 0;
        typed = '';
        errors = 0;
        correct = 0;
        keystrokes = [];
        target = choosePassage();
        modal.querySelector('[data-typing-test]').inert = false;
        $('results').hidden = true;
        $('restart-prompt').hidden = true;
        $('speed-label').textContent = level === 'hard' ? 'NPM' : 'WPM';
        $('description').textContent = descriptions[level];
        $('speed').textContent = '0';
        $('accuracy').textContent = '100%';
        $('errors').textContent = '0';
        $('correct').textContent = '0';
        $('consistency').textContent = '–';
        $('passage').classList.remove('shake');
        drawPassage();
    }

    function setLevel(value) {
        level = value;
        modal.querySelectorAll('[data-level]').forEach((button) => {
            button.classList.toggle('active', button.dataset.level === value);
        });
        reset();
        $('arena').focus({ preventScroll: true });
    }

    function openRestartPrompt() {
        if (started && !finished && !pausedAt) pausedAt = Date.now();
        $('restart-prompt').hidden = false;
        modal.querySelector('[data-typing-test]').inert = true;
        $('results').inert = true;
        $('restart-no').focus();
    }

    function closeRestartPrompt() {
        $('restart-prompt').hidden = true;
        if (pausedAt) {
            pausedMs += Date.now() - pausedAt;
            pausedAt = 0;
        }
        modal.querySelector('[data-typing-test]').inert = finished;
        $('results').inert = false;
        if (!$('results').hidden) {
            window.clearTimeout(autoResetTimer);
            autoResetTimer = window.setTimeout(() => {
                if (!modal.hidden && $('restart-prompt').hidden) {
                    reset();
                    $('arena').focus({ preventScroll: true });
                }
            }, AUTO_RESET_DELAY);
            $('retry').focus();
        }
        else $('arena').focus();
    }

    function closeModal() {
        if (modal.hidden) return;

        window.clearTimeout(autoResetTimer);
        autoResetTimer = null;
        keydownController?.abort();
        keydownController = null;
        keyFlashTimeouts.forEach((timeout) => window.clearTimeout(timeout));
        keyFlashTimeouts.clear();
        modal.hidden = true;
        document.body.classList.remove('kyeno-typing-open');
        if (layout) layout.inert = previousLayoutInert;
        previousFocus?.focus();
    }

    function visibleFocusables(container) {
        return [...container.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
            .filter((element) => !element.closest('[hidden], [inert]'));
    }

    function handleKeydown(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            if (!$('restart-prompt').hidden) closeRestartPrompt();
            else openRestartPrompt();
            return;
        }

        if (event.key === 'Tab') {
            const focusables = visibleFocusables(modal);
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (!first || !last) return;
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
            return;
        }

        if (finished || !$('results').hidden || !$('arena').contains(document.activeElement)) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Backspace') {
            event.preventDefault();
            if (!started) start();
            typed = typed.slice(0, -1);
            updatePassage();
            metrics();
            return;
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            if (target[typed.length] === '\n') inputCharacter('\n');
            return;
        }

        if (event.key.length === 1) {
            event.preventDefault();
            inputCharacter(event.key);
        }
    }

    function highlightKey(event) {
        const label = event.key === ' ' ? 'space' : event.key.toLowerCase();
        const key = [...$('keyboard').querySelectorAll('[data-key]')]
            .find((element) => element.dataset.key === label || element.dataset.shift === event.key);
        if (!key) return;

        key.classList.add('pressed');
        const timeout = window.setTimeout(() => {
            key.classList.remove('pressed');
            keyFlashTimeouts.delete(timeout);
        }, 100);
        keyFlashTimeouts.add(timeout);
    }

    function openModal(trigger) {
        if (!modal.hidden) return;

        previousFocus = trigger || document.activeElement;
        previousLayoutInert = layout?.inert || false;
        modal.hidden = false;
        document.body.classList.add('kyeno-typing-open');
        if (layout) layout.inert = true;

        level = 'easy';
        soundOn = false;
        $('sound').setAttribute('aria-pressed', 'false');
        modal.querySelectorAll('[data-level]').forEach((button) => {
            button.classList.toggle('active', button.dataset.level === level);
        });
        reset();

        keydownController = new AbortController();
        document.addEventListener('keydown', handleKeydown, { signal: keydownController.signal });
        document.addEventListener('keydown', highlightKey, { signal: keydownController.signal });
        $('arena').focus({ preventScroll: true });
    }

    modal.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;

        if (target.closest('[data-typing-close]')) closeModal();
        else if (target.closest('#typing-levels [data-level]')) {
            setLevel(target.closest('[data-level]').dataset.level);
        } else if (target.closest('#typing-sound')) {
            soundOn = !soundOn;
            $('sound').setAttribute('aria-pressed', String(soundOn));
        } else if (target.closest('#typing-retry')) {
            reset();
            $('arena').focus();
        } else if (target.closest('#typing-other')) {
            const order = ['easy', 'medium', 'hard'];
            setLevel(order[(order.indexOf(level) + 1) % order.length]);
            $('arena').focus();
        } else if (target.closest('#typing-close-results')) {
            reset();
            $('arena').focus();
        } else if (target.closest('#typing-restart-yes')) {
            reset();
            $('arena').focus();
        } else if (target.closest('#typing-restart-no')) {
            closeRestartPrompt();
        } else if (target.closest('#typing-arena')) {
            $('arena').focus();
        }
    });

    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const trigger = target.closest('[data-typing-test-open]');
        if (trigger) openModal(trigger);
    });

    makeKeyboard();
    reset();
}
