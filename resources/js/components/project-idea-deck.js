const showcase = document.querySelector('[data-idea-showcase]');
const deck = showcase?.querySelector('[data-idea-deck]');

if (showcase && deck) {
    const originals = [...deck.querySelectorAll('[data-idea-card]')];
    const track = document.createElement('div');
    track.className = 'idea-track';
    originals.forEach((card, index) => {
        card.style.setProperty('--idea-index', index);
        track.append(card);
    });
    originals.forEach((card) => {
        const copy = card.cloneNode(true);
        copy.classList.add('idea-card--duplicate');
        copy.setAttribute('aria-hidden', 'true');
        copy.inert = true;
        track.append(copy);
    });
    deck.append(track);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let openedCard = null;

    function setPaused(paused) {
        track.classList.toggle('is-paused', paused || reducedMotion.matches || !showcase.closest('.view')?.classList.contains('active'));
    }

    function closeCard(restoreFocus = true) {
        if (!openedCard) return;
        const card = openedCard;
        card.classList.remove('is-flipped');
        card.querySelector('.idea-card-back')?.setAttribute('aria-hidden', 'true');
        if (card.querySelector('.idea-card-back')) card.querySelector('.idea-card-back').inert = true;
        card.querySelector('[data-idea-flip]')?.setAttribute('aria-expanded', 'false');
        openedCard = null;
        setPaused(deck.matches(':hover') || deck.contains(document.activeElement));
        if (restoreFocus) card.querySelector('[data-idea-flip]')?.focus();
    }

    function flipCard(card) {
        if (openedCard && openedCard !== card) closeCard();
        if (openedCard === card) return;
        openedCard = card;
        card.classList.add('is-flipped');
        card.querySelector('.idea-card-back')?.setAttribute('aria-hidden', 'false');
        if (card.querySelector('.idea-card-back')) card.querySelector('.idea-card-back').inert = false;
        card.querySelector('[data-idea-flip]')?.setAttribute('aria-expanded', 'true');
        setPaused(true);
        card.querySelector('[data-idea-close]')?.focus();
    }

    deck.addEventListener('pointerenter', () => setPaused(true));
    deck.addEventListener('pointerleave', () => {
        if (!openedCard) setPaused(false);
    });
    deck.addEventListener('focusin', () => setPaused(true));
    deck.addEventListener('focusout', (event) => {
        if (!openedCard && !deck.contains(event.relatedTarget)) setPaused(deck.matches(':hover'));
    });
    deck.addEventListener('click', (event) => {
        const close = event.target.closest('[data-idea-close]');
        const flip = event.target.closest('[data-idea-flip]');
        if (close) closeCard();
        else if (flip && !flip.closest('.idea-card--duplicate')) flipCard(flip.closest('[data-idea-card]'));
    });
    document.addEventListener('pointerdown', (event) => {
        if (openedCard && !showcase.contains(event.target)) closeCard(false);
    });
    deck.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && openedCard) {
            event.preventDefault();
            closeCard();
        }
    });

    const status = showcase.querySelector('[data-idea-status]');
    const directionButtons = [...showcase.querySelectorAll('[data-idea-direction]')];
    let activeDirection = null;
    let speed = 1;
    directionButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const direction = button.dataset.ideaDirection;
            const nextDirection = activeDirection === direction && speed === 3 ? null : direction;
            const nextSpeed = nextDirection === null ? 1 : activeDirection === direction ? speed + 1 : 2;
            const directionChanged = (activeDirection === 'backward') !== (nextDirection === 'backward');
            const animation = track.getAnimations().find((item) => item.animationName === 'idea-carousel');
            const duration = Number(animation?.effect?.getTiming().duration);
            const progress = duration ? (Number(animation?.currentTime || 0) % duration) / duration : 0;
            track.classList.toggle('is-reversed', nextDirection === 'backward');
            track.classList.toggle('is-forward', nextDirection === 'forward');
            if (animation) {
                if (directionChanged && duration) {
                    animation.currentTime = (1 - progress) * duration;
                }
                animation.playbackRate = nextSpeed;
            }

            activeDirection = nextDirection;
            speed = nextSpeed;
            directionButtons.forEach((control) => {
                const active = control.dataset.ideaDirection === activeDirection;
                control.classList.toggle('is-fast', active);
                control.setAttribute('aria-pressed', String(active));
                control.setAttribute('aria-label', active
                    ? speed === 2
                        ? `Carousel moving ${activeDirection} at ×2 speed. Click to increase to ×3.`
                        : `Carousel moving ${activeDirection} at ×3 speed. Click to return to normal.`
                    : `Accelerate carousel ${control.dataset.ideaDirection} to ×2 speed`);
            });
            if (status) status.textContent = activeDirection
                ? `Carousel moving ${activeDirection} at ×${speed} speed`
                : 'Carousel moving forward at normal speed';
        });
    });

    showcase.addEventListener('click', (event) => {
        const link = event.target.closest('[data-idea-project-link]');
        if (!link) return;
        event.preventDefault();
        closeCard(false);
        document.dispatchEvent(new CustomEvent('kyeno:project-reveal', {
            detail: {
                projectId: link.dataset.ideaProjectLink,
                categoryId: link.dataset.ideaCategory,
            },
        }));
    });

    const projectsView = showcase.closest('.view');
    let hasEntered = false;
    let entranceTimer = null;
    const visibilityObserver = new MutationObserver(() => {
        const active = projectsView?.classList.contains('active');
        if (!active) {
            window.clearTimeout(entranceTimer);
            setPaused(true);
            return;
        }
        if (!hasEntered) {
            hasEntered = true;
            showcase.classList.add('is-entered');
            entranceTimer = window.setTimeout(() => setPaused(deck.matches(':hover') || Boolean(openedCard)), reducedMotion.matches ? 0 : 820);
        } else {
            setPaused(deck.matches(':hover') || Boolean(openedCard));
        }
    });
    if (projectsView) visibilityObserver.observe(projectsView, { attributes: true, attributeFilter: ['class', 'hidden'] });
    reducedMotion.addEventListener('change', () => setPaused(deck.matches(':hover') || Boolean(openedCard)));
    if (projectsView?.classList.contains('active')) {
        hasEntered = true;
        showcase.classList.add('is-entered');
        setTimeout(() => setPaused(deck.matches(':hover')), reducedMotion.matches ? 0 : 820);
    } else {
        setPaused(true);
    }
}
