import '../../css/components/chibi-companion.css';

document.addEventListener('kyeno:tech-stack-ready', () => {
    const kyenoChibiRoot = document.querySelector('[data-kyeno-chibi]');

    if (!kyenoChibiRoot) {
        return;
    }

    const kyenoChibiHome = document.getElementById('home');
    const kyenoChibiBubbleField = document.getElementById('home-tech-bubbles');
    const kyenoChibiCluster = kyenoChibiBubbleField?.querySelector('.home-tech-cluster');
    const kyenoChibiSprite = kyenoChibiRoot.querySelector('.kyeno-chibi__image');
    const kyenoChibiDialogue = kyenoChibiRoot.querySelector('.kyeno-chibi__dialogue');
    const kyenoChibiDialogueText = kyenoChibiDialogue?.querySelector('.kyeno-chibi__dialogue-text');
    const kyenoChibiInitialDialogue = kyenoChibiDialogueText.textContent.trim();
    const kyenoChibiDialogueActions = kyenoChibiDialogue?.querySelector('.kyeno-chibi__dialogue-actions');
    const kyenoChibiShadow = kyenoChibiRoot.querySelector('.kyeno-chibi__shadow');
    const kyenoChibiReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const kyenoChibiAssetBase = kyenoChibiRoot.dataset.assetBase.replace(/\/$/, '');
    const kyenoChibiCanvasSize = 1080;
    const kyenoChibiDialogueWordInterval = 80;
    const kyenoChibiDialogueBaseWidth = 310;
    const kyenoChibiDialoguePreferredWidth = 340;
    const kyenoChibiSleepingDialoguePreferredWidth = 460;
    // The fallback points to the rightmost Z on the standardized sleeping_05 canvas.
    const kyenoChibiSleepingZAnchorFallback = { x: 853, y: 71 };
    const kyenoChibiFrames = {
        idleBubble01: 'idle_bubble/idle_bubble_01_open.png',
        idleBubble02: 'idle_bubble/idle_bubble_02_closed.png',
        sleeping01: 'sleeping/sleeping_01.png',
        sleeping02: 'sleeping/sleeping_02.png',
        sleeping03: 'sleeping/sleeping_03.png',
        sleeping04: 'sleeping/sleeping_04.png',
        sleeping05: 'sleeping/sleeping_05.png',
        falling01: 'falling/falling_01.png',
        falling02: 'falling/falling_02.png',
        falling03: 'falling/falling_03.png',
        falling04: 'falling/falling_04.png',
        falling05: 'falling/falling_05.png',
        falling06: 'falling/falling_06.png',
        recoveryLanding: 'recovery/recovery_01_landing.png',
        recoveryGettingUp: 'recovery/recovery_02_getting_up.png',
        recoveryStanding: 'recovery/recovery_03_standing.png',
        recoveryDustingOff: 'recovery/recovery_04_dusting_off.png',
        recoveryFixingHair: 'recovery/recovery_05_fixing_hair.png',
        recoveryReady: 'recovery/recovery_06_ready_to_react.png',
        angryClosed: 'angry/angry_01_closed_mouth.png',
        angryOpen: 'angry/angry_02_open_mouth.png',
        angryArms: 'angry/angry_03_arms_crossed.png',
        friendlySoft: 'friendly/friendly_01_softening_smile.png',
        friendlySmile: 'friendly/friendly_02_cheerful_smile.png',
        friendlyWave: 'friendly/friendly_03_wave.png',
        friendlyReturn: 'friendly/friendly_04_wave_return.png',
        walkLeft: 'walking/walking_01_left_step.png',
        walkLeftPassing: 'walking/walking_02_left_passing.png',
        walkRight: 'walking/walking_03_right_step.png',
        walkRightPassing: 'walking/walking_04_right_passing.png',
        sittingLowering: 'final_sitting/final_sitting_00_lowering.png',
        sittingOpen: 'final_sitting/final_sitting_01_open.png',
        sittingClosed: 'final_sitting/final_sitting_02_closed.png',
        sittingLazy: 'final_sitting/final_sitting_03_lazy.png',
        shock01: 'shock/shock_01.png',
        shock02: 'shock/shock_02.png',
        tickle01: 'tickle/tickle_01.png',
        tickle02: 'tickle/tickle_02.png',
        tickle03: 'tickle/tickle_03.png',
        tickle04: 'tickle/tickle_04.png',
    };
    const kyenoChibiPhases = [
        'INITIAL_BUBBLE_IDLE',
        'FALLING',
        'RECOVERY',
        'ANGRY',
        'FRIENDLY',
        'WALKING',
        'FINAL_SITTING',
        'POST_FALL_SLEEPING_INTRO',
        'POST_FALL_SLEEPING_IDLE',
        'SHOCK',
        'TICKLE_START',
        'TICKLE_LOOP',
        'TICKLE_END',
        'TICKLE_REACTION',
    ];
    const kyenoChibiSleepingIntro = [
        ['sleeping01', 500],
        ['sleeping02', 500],
        ['sleeping03', 500],
        ['sleeping04', 500],
        ['sleeping05', 500],
    ];
    const kyenoChibiInitialIntroductionFrames = [
        ['idleBubble01', 2000],
        ['idleBubble02', 500],
    ];
    const kyenoChibiIntroductionDialogue = 'Don\'t pop the bubble\nI\'m sitting on!';
    const kyenoChibiAngryDialogue = 'I told you not to pop it.';
    const kyenoChibiStartledDialogue = 'You startled me!';
    const kyenoChibiSleepingDialogue = 'While I\'m sleeping, you can ask me\nsomething or try the Typing Test.';
    const kyenoChibiMobileIntroductionDialogue = 'Don\'t pop the bubble\nI\'m sitting on!';
    const kyenoChibiMobileDialogue = 'While I\'m sleeping you can ask anything about me';
    const kyenoChibiTickleDialogue = 'Stop! That tickles me!';
    const kyenoChibiTickleLaughingDialogue = "Ahahaha! Stop, I can't take it!";
    const kyenoChibiSleepingIdle = [
        ['sleeping04', 650],
        ['sleeping05', 650],
    ];
    const kyenoChibiFallingFrames = [
        ['falling01', 180],
        ['falling02', 180],
        ['falling03', 180],
        ['falling04', 180],
        ['falling05', 260],
        ['falling06', 320],
    ];
    const kyenoChibiRecoveryFrames = [
        ['recoveryGettingUp', 520],
        ['recoveryStanding', 440],
        ['recoveryDustingOff', 480],
        ['recoveryFixingHair', 480],
        ['recoveryReady', 500],
    ];
    const kyenoChibiAngryFrames = [
        ['angryClosed', 440],
        ['angryOpen', 650],
        ['angryArms', 900],
    ];
    const kyenoChibiFriendlyFrames = [
        ['friendlySoft', 520],
        ['friendlySmile', 580],
        ['friendlyWave', 760],
        ['friendlyReturn', 640],
    ];
    const kyenoChibiFinalSittingFrames = [
        ['sittingLowering', 520],
        ['sittingOpen', 500],
        ['sittingClosed', 650],
        ['sittingLazy', 700],
    ];
    const kyenoChibiShockFrames = [
        ['shock01', 350],
        ['shock02', 450],
    ];
    const kyenoChibiTickleLoopFrames = ['tickle02', 'tickle03'];
    const kyenoChibiTickleMovementThreshold = 14;
    const kyenoChibiTickleAxisThreshold = 4;
    const kyenoChibiTickleHitboxRadiusX = 0.32;
    const kyenoChibiTickleHitboxRadiusY = 0.32;
    const kyenoChibiTickleAlphaThreshold = 16;
    const kyenoChibiDialogueEarLevel = 0.34;
    const kyenoChibiDialogueGap = 8;
    const kyenoChibiSleepingZBandRatio = 0.22;
    const kyenoChibiSleepingZAnchorWidthRatio = 0.06;
    const kyenoChibiPreloadedFrames = {};
    const kyenoChibiVisibleBounds = new Map();
    const kyenoChibiDialogueHeadEdges = new Map();
    const kyenoChibiSleepingZAnchors = new Map();
    let kyenoChibiPhase = 'INITIAL_BUBBLE_IDLE';
    let kyenoChibiGiantBubblePopped = false;
    let kyenoChibiPostFallSleepingReached = false;
    let kyenoChibiShockPlaying = false;
    let kyenoChibiPostShockSleepingComplete = false;
    let kyenoChibiShockEligible = false;
    let kyenoChibiHasPlayedShock = false;
    let kyenoChibiSleepingDialogueActive = false;
    let kyenoChibiSleepingDialogueFontSize = null;
    let kyenoChibiTickleReplacesSleepingDialogue = false;
    let kyenoChibiTickleResumeShockEligible = false;
    let kyenoChibiTickleDialogueTransition = Promise.resolve(true);
    let kyenoChibiActiveController = new AbortController();
    let kyenoChibiDialogueRevealController = null;
    let kyenoChibiFollowFrame = null;
    let kyenoChibiLandingLeft = 0;
    let kyenoChibiTicklePlaying = false;
    let kyenoChibiTickleResumePhase = null;
    let kyenoChibiTickleResumePose = null;
    let kyenoChibiTickleEnded = false;
    let kyenoChibiTicklePointerId = null;
    let kyenoChibiTicklePointerMode = null;
    let kyenoChibiTickleLastPointer = null;
    let kyenoChibiTickleLastMoveAt = 0;
    let kyenoChibiTickleWaiter = null;
    let kyenoChibiTickleCandidate = null;
    let kyenoChibiTickleClickPoint = null;
    let kyenoChibiTickleClickTimer = null;
    let kyenoChibiHitCanvasPose = null;

    if (
        !kyenoChibiHome
        || !kyenoChibiBubbleField
        || !kyenoChibiCluster
        || !kyenoChibiSprite
        || !kyenoChibiDialogue
        || !kyenoChibiDialogueText
        || !kyenoChibiDialogueActions
        || !kyenoChibiShadow
    ) {
        console.error('The chibi companion could not attach to the existing technology bubble.');
        return;
    }

    const kyenoChibiHitCanvas = document.createElement('canvas');
    const kyenoChibiHitContext = kyenoChibiHitCanvas.getContext('2d', { willReadFrequently: true });
    if (!kyenoChibiHitContext) {
        console.error('The chibi companion could not initialize its transparent-artwork hit test.');
        return;
    }

    Object.entries(kyenoChibiFrames).forEach(([pose, frame]) => {
        const image = new Image();
        image.addEventListener('error', () => {
            console.error(`The chibi artwork could not be loaded: ${frame}`);
        }, { once: true });
        image.addEventListener('load', () => {
            if (image.naturalWidth !== kyenoChibiCanvasSize || image.naturalHeight !== kyenoChibiCanvasSize) {
                console.error(`The chibi artwork dimensions do not match the standardized canvas: ${frame}`);
            }
        }, { once: true });
        image.src = `${kyenoChibiAssetBase}/${frame}`;
        kyenoChibiPreloadedFrames[pose] = image;
    });

    function kyenoChibiSetPhase(phase) {
        kyenoChibiRoot.classList.remove(...kyenoChibiPhases.map((name) => `kyeno-chibi--${name.toLowerCase().replace(/_/g, '-')}`));
        kyenoChibiPhase = phase;
        kyenoChibiRoot.dataset.state = phase;
        kyenoChibiRoot.classList.add(`kyeno-chibi--${phase.toLowerCase().replace(/_/g, '-')}`);
    }

    function kyenoChibiSetPose(pose) {
        kyenoChibiSprite.src = kyenoChibiPreloadedFrames[pose].src;
        kyenoChibiSprite.dataset.pose = pose;
    }

    function kyenoChibiSetDialogue(message, animationSignal = null, preserveDialogueActions = false) {
        kyenoChibiDialogueRevealController?.abort();
        kyenoChibiDialogueRevealController = null;
        kyenoChibiDialogueText.classList.toggle(
            'kyeno-chibi__dialogue-text--single-line',
            message === kyenoChibiInitialDialogue || message === kyenoChibiAngryDialogue,
        );
        kyenoChibiDialogueText.classList.toggle(
            'kyeno-chibi__dialogue-text--two-line',
            message === kyenoChibiIntroductionDialogue || message === kyenoChibiSleepingDialogue,
        );
        if (!preserveDialogueActions) {
            kyenoChibiDialogueActions.hidden = true;
            kyenoChibiSleepingDialogueActive = false;
        }
        kyenoChibiDialogueText.textContent = '';
        kyenoChibiDialogue.hidden = !message;

        if (!message) {
            return Promise.resolve(true);
        }

        const revealController = new AbortController();
        kyenoChibiDialogueRevealController = revealController;
        const abortReveal = () => revealController.abort();
        if (animationSignal?.aborted) {
            abortReveal();
        } else {
            animationSignal?.addEventListener('abort', abortReveal, { once: true });
        }

        const words = message.match(/\S+\s*/g) || [];
        return (async () => {
            try {
                let revealedText = '';
                for (const [index, word] of words.entries()) {
                    if (revealController.signal.aborted) {
                        return false;
                    }
                    revealedText += word;
                    kyenoChibiDialogueText.textContent = revealedText;
                    kyenoChibiUpdateDialogueCorner();
                    if (
                        index < words.length - 1
                        && !await kyenoChibiWait(kyenoChibiDialogueWordInterval, revealController.signal)
                    ) {
                        return false;
                    }
                }
                return !revealController.signal.aborted;
            } finally {
                animationSignal?.removeEventListener('abort', abortReveal);
                if (kyenoChibiDialogueRevealController === revealController) {
                    kyenoChibiDialogueRevealController = null;
                }
            }
        })();
    }

    function kyenoChibiShowSleepingDialogue(animationSignal) {
        kyenoChibiSleepingDialogueActive = true;
        kyenoChibiDialogueActions.hidden = false;
        if (!kyenoChibiGiantBubblePopped) {
            kyenoChibiSleepingDialogueFontSize = Number.parseFloat(
                getComputedStyle(kyenoChibiDialogueText).fontSize,
            );
        }
        if (kyenoChibiGiantBubblePopped) {
            kyenoChibiUpdateSleepingDialogueLayout();
        }
        const sleepingDialogue = window.matchMedia('(max-width: 650px)').matches
            ? kyenoChibiMobileDialogue
            : kyenoChibiSleepingDialogue;
        return kyenoChibiSetDialogue(sleepingDialogue, animationSignal, true);
    }

    function kyenoChibiUpdateSleepingDialogueLayout() {
        if (!kyenoChibiSleepingDialogueActive || !kyenoChibiGiantBubblePopped) {
            return;
        }

        if (window.matchMedia('(max-width: 650px)').matches) {
            if (!kyenoChibiPositionDialogueLeft()) {
                const dialogueWidth = kyenoChibiGetSleepingDialogueWidth();
                kyenoChibiSetDialogueSide(false);
                kyenoChibiSetDialogueAbove(true);
                kyenoChibiPositionDialogueAbove(
                    dialogueWidth,
                    kyenoChibiGetDialogueFontSize(dialogueWidth),
                );
            }
            return;
        }

        const dialogueWidth = kyenoChibiGetSleepingDialogueWidth();
        kyenoChibiSetDialogueSide(false);
        kyenoChibiSetDialogueAbove(false);
        if (!kyenoChibiPositionDialogueBesideSleepingZ()) {
            kyenoChibiSetDialogueBesideSleepingZ(false);
            kyenoChibiSetDialogueAbove(true);
            kyenoChibiPositionDialogueAbove(
                dialogueWidth,
                kyenoChibiGetDialogueFontSize(dialogueWidth),
            );
        }
    }

    async function kyenoChibiTransitionDialogueText(message, animationSignal) {
        const transitionClass = 'kyeno-chibi__dialogue-text--transitioning';
        kyenoChibiDialogueText.classList.add(transitionClass);
        if (!await kyenoChibiWait(kyenoChibiDuration(180), animationSignal)) {
            kyenoChibiDialogueText.classList.remove(transitionClass);
            return false;
        }

        const reveal = kyenoChibiSetDialogue(message, animationSignal, true);
        kyenoChibiDialogueText.classList.remove(transitionClass);
        return reveal;
    }

    function kyenoChibiGetDialogueFontSize(width) {
        const scale = Math.min(1, width / kyenoChibiDialogueBaseWidth);
        return Math.max(16, 24 * scale);
    }

    function kyenoChibiGetSleepingDialogueWidth() {
        return Math.min(
            kyenoChibiSleepingDialoguePreferredWidth,
            (window.innerWidth - 16) / 0.75,
        );
    }

    function kyenoChibiGetLandingDialogueWidth(characterWidth, landingLeft) {
        const dialogueGap = characterWidth * 0.094 - 2.5;
        const dialogueSpace = kyenoChibiHome.clientWidth - landingLeft - characterWidth + dialogueGap - 12;
        const minimumDialogueWidth = window.innerWidth <= 400 ? 72 : 80;
        return Math.max(minimumDialogueWidth, Math.min(460, dialogueSpace));
    }

    function kyenoChibiGetExpectedLandingDialogueWidth() {
        if (window.innerWidth <= 650) {
            return kyenoChibiSleepingDialogueActive
                ? kyenoChibiGetSleepingDialogueWidth()
                : Math.min(460, window.innerWidth);
        }

        const homeRect = kyenoChibiHome.getBoundingClientRect();
        const characterRect = kyenoChibiRoot.getBoundingClientRect();
        const characterLeft = characterRect.left - homeRect.left;
        const landingLeft = Math.max(
            0,
            Math.min(
                kyenoChibiHome.clientWidth - characterRect.width - 16,
                characterLeft + 18,
            ),
        );
        return kyenoChibiGetLandingDialogueWidth(characterRect.width, landingLeft);
    }

    function kyenoChibiSetDialogueSize(width, fontSize = kyenoChibiGetDialogueFontSize(width)) {
        if (kyenoChibiSleepingDialogueActive) {
            if (kyenoChibiGiantBubblePopped && kyenoChibiSleepingDialogueFontSize !== null) {
                fontSize = kyenoChibiSleepingDialogueFontSize;
            } else if (!kyenoChibiGiantBubblePopped) {
                kyenoChibiSleepingDialogueFontSize = fontSize;
            }
        }

        const scale = Math.min(1, width / kyenoChibiDialogueBaseWidth);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-dialogue-width', `${width}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-dialogue-font-size', `${fontSize}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-dialogue-padding-y', `${22 * scale}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-dialogue-padding-x', `${28 * scale}px`);
        kyenoChibiUpdateDialogueCorner();
    }

    function kyenoChibiUpdateDialogueCorner() {
        if (kyenoChibiDialogue.hidden) {
            return;
        }

        let dialogueRect = kyenoChibiDialogue.getBoundingClientRect();
        const characterRect = kyenoChibiSprite.getBoundingClientRect();
        if (!dialogueRect.width || !dialogueRect.height || !characterRect.width || !characterRect.height) {
            return;
        }

        const isDialogueAbove = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--above');
        if (isDialogueAbove) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        } else {
            const isDialogueOnLeft = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--left');
            const pose = kyenoChibiSprite.dataset.pose;
            const image = kyenoChibiPreloadedFrames[pose];
            const headEdges = kyenoChibiGetDialogueHeadEdges(pose);
            const currentShiftX = Number.parseFloat(
                kyenoChibiDialogue.style.getPropertyValue('--kyeno-chibi-dialogue-proximity-shift-x'),
            ) || 0;
            let characterSideX = characterRect.left + characterRect.width * (isDialogueOnLeft ? 0.12 : 0.88);
            if (headEdges && image?.naturalWidth) {
                characterSideX = characterRect.left
                    + (isDialogueOnLeft ? headEdges.minX : headEdges.maxX)
                    * characterRect.width / image.naturalWidth;
            }
            const dialogueEdgeX = isDialogueOnLeft ? dialogueRect.right : dialogueRect.left;
            const targetEdgeX = characterSideX + (isDialogueOnLeft ? -kyenoChibiDialogueGap : kyenoChibiDialogueGap);
            const correctedShiftX = currentShiftX + targetEdgeX - dialogueEdgeX;
            if (Math.abs(correctedShiftX - currentShiftX) > 0.5) {
                kyenoChibiDialogue.style.setProperty(
                    '--kyeno-chibi-dialogue-proximity-shift-x',
                    `${correctedShiftX}px`,
                );
            }
            dialogueRect = kyenoChibiDialogue.getBoundingClientRect();
        }

        const characterX = characterRect.left + characterRect.width / 2;
        const characterCenterY = characterRect.top + characterRect.height / 2;
        let characterEarY = characterRect.top + characterRect.height * kyenoChibiDialogueEarLevel
            - kyenoChibiDialogueGap;
        const pose = kyenoChibiSprite.dataset.pose;
        const image = kyenoChibiPreloadedFrames[pose];
        const headEdges = kyenoChibiGetDialogueHeadEdges(pose);
        if (headEdges && image?.naturalHeight) {
            characterEarY = characterRect.top
                + headEdges.y * characterRect.height / image.naturalHeight
                - kyenoChibiDialogueGap;
        }
        const corners = [
            { name: 'bottom-left', x: dialogueRect.left, y: dialogueRect.bottom },
            { name: 'bottom-right', x: dialogueRect.right, y: dialogueRect.bottom },
            { name: 'top-left', x: dialogueRect.left, y: dialogueRect.top },
            { name: 'top-right', x: dialogueRect.right, y: dialogueRect.top },
        ];
        let pointerTargetX = characterX;
        let pointerTargetY = characterCenterY;
        if (kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--sleeping-z')) {
            const sleepingZAnchor = kyenoChibiGetSleepingZAnchor();
            const sleepingFrame = kyenoChibiPreloadedFrames.sleeping05;
            if (sleepingZAnchor && sleepingFrame?.naturalWidth && sleepingFrame.naturalHeight) {
                pointerTargetX = characterRect.left
                    + sleepingZAnchor.x * characterRect.width / sleepingFrame.naturalWidth;
                pointerTargetY = characterRect.top
                    + sleepingZAnchor.y * characterRect.height / sleepingFrame.naturalHeight;
            }
        }
        let nearestCorner = corners[0];
        let nearestDistance = Number.POSITIVE_INFINITY;

        for (const corner of corners) {
            const distance = (corner.x - pointerTargetX) ** 2 + (corner.y - pointerTargetY) ** 2;
            if (distance < nearestDistance) {
                nearestCorner = corner;
                nearestDistance = distance;
            }
        }

        kyenoChibiDialogue.dataset.pointerCorner = nearestCorner.name;

        if (
            !kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--above')
            && !kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--sleeping-z')
            && nearestCorner.name.startsWith('bottom-')
        ) {
            const currentShiftY = Number.parseFloat(
                kyenoChibiDialogue.style.getPropertyValue('--kyeno-chibi-dialogue-shift-y'),
            ) || 0;
            const correctedShiftY = Math.min(0, currentShiftY + characterEarY - dialogueRect.bottom);
            if (Math.abs(correctedShiftY - currentShiftY) > 0.5) {
                kyenoChibiDialogue.style.setProperty(
                    '--kyeno-chibi-dialogue-shift-y',
                    `${correctedShiftY}px`,
                );
            }
        }
    }

    function kyenoChibiSetDialogueSide(isLeft) {
        const changed = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--left') !== isLeft;
        kyenoChibiDialogue.classList.toggle('kyeno-chibi__dialogue--left', isLeft);
        if (changed) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        }
        kyenoChibiUpdateDialogueCorner();
    }

    function kyenoChibiPositionDialogueLeft() {
        const characterRect = kyenoChibiRoot.getBoundingClientRect();
        const availableWidth = (characterRect.left - 16) / 0.75;
        if (availableWidth < 140) {
            return false;
        }

        kyenoChibiSetDialogueBesideSleepingZ(false);
        kyenoChibiSetDialogueAbove(false);
        kyenoChibiSetDialogueUpperRight(false);
        kyenoChibiSetDialogueSide(true);
        const width = Math.min(340, availableWidth);
        kyenoChibiSetDialogueSize(width, kyenoChibiGetDialogueFontSize(width));
        kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-x');
        kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
        kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        return true;
    }

    function kyenoChibiSetDialogueAbove(isAbove) {
        const changed = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--above') !== isAbove;
        kyenoChibiDialogue.classList.toggle('kyeno-chibi__dialogue--above', isAbove);
        if (changed) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        }
        if (!isAbove) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-x');
        }
        kyenoChibiUpdateDialogueCorner();
    }

    function kyenoChibiSetDialogueUpperRight(isUpperRight) {
        const changed = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--upper-right') !== isUpperRight;
        kyenoChibiDialogue.classList.toggle('kyeno-chibi__dialogue--upper-right', isUpperRight);
        if (changed) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        }
        kyenoChibiUpdateDialogueCorner();
    }

    function kyenoChibiSetDialogueBesideSleepingZ(isBesideSleepingZ) {
        const changed = kyenoChibiDialogue.classList.contains('kyeno-chibi__dialogue--sleeping-z') !== isBesideSleepingZ;
        kyenoChibiDialogue.classList.toggle('kyeno-chibi__dialogue--sleeping-z', isBesideSleepingZ);
        if (changed) {
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-sleeping-z-left');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-sleeping-z-bottom');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
            kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-proximity-shift-x');
        }
    }

    function kyenoChibiPositionDialogueAbove(
        dialogueWidth = Math.min(460, window.innerWidth),
        dialogueFontSize = kyenoChibiGetDialogueFontSize(dialogueWidth),
    ) {
        const characterRect = kyenoChibiRoot.getBoundingClientRect();
        const visibleDialogueWidth = dialogueWidth * 0.75;
        const centeredLeft = characterRect.left + characterRect.width / 2 - visibleDialogueWidth / 2;
        const minimumShift = 16 - centeredLeft;
        const maximumShift = window.innerWidth - 16 - visibleDialogueWidth - centeredLeft;
        const shiftX = Math.max(minimumShift, Math.min(0, maximumShift));

        kyenoChibiSetDialogueSize(dialogueWidth, dialogueFontSize);
        kyenoChibiDialogue.style.removeProperty('--kyeno-chibi-dialogue-shift-y');
        kyenoChibiDialogue.style.setProperty('--kyeno-chibi-dialogue-shift-x', `${shiftX}px`);

        const quoteButton = kyenoChibiHome.querySelector('.hero-bottom .inquiry-trigger');
        if (quoteButton) {
            const dialogueRect = kyenoChibiDialogue.getBoundingClientRect();
            const quoteButtonRect = quoteButton.getBoundingClientRect();
            const overlapsQuoteButton = (
                dialogueRect.left < quoteButtonRect.right
                && dialogueRect.right > quoteButtonRect.left
                && dialogueRect.top < quoteButtonRect.bottom
                && dialogueRect.bottom > quoteButtonRect.top
            );
            if (overlapsQuoteButton) {
                kyenoChibiDialogue.style.setProperty(
                    '--kyeno-chibi-dialogue-shift-y',
                    `${(quoteButtonRect.top - kyenoChibiDialogueGap - dialogueRect.bottom) / 0.75}px`,
                );
            }
        }
        kyenoChibiUpdateDialogueCorner();
    }

    function kyenoChibiDrawHitCanvas(pose) {
        const image = kyenoChibiPreloadedFrames[pose];
        if (!image?.complete || !image.naturalWidth || !image.naturalHeight) {
            return false;
        }

        if (kyenoChibiHitCanvas.width !== image.naturalWidth || kyenoChibiHitCanvas.height !== image.naturalHeight) {
            kyenoChibiHitCanvas.width = image.naturalWidth;
            kyenoChibiHitCanvas.height = image.naturalHeight;
        }
        kyenoChibiHitContext.clearRect(0, 0, image.naturalWidth, image.naturalHeight);
        kyenoChibiHitContext.drawImage(image, 0, 0);
        kyenoChibiHitCanvasPose = pose;
        return true;
    }

    function kyenoChibiGetVisibleBounds(pose) {
        if (kyenoChibiVisibleBounds.has(pose)) {
            return kyenoChibiVisibleBounds.get(pose);
        }
        if (!kyenoChibiDrawHitCanvas(pose)) {
            return null;
        }

        const imageData = kyenoChibiHitContext.getImageData(0, 0, kyenoChibiHitCanvas.width, kyenoChibiHitCanvas.height);
        let minX = kyenoChibiHitCanvas.width;
        let minY = kyenoChibiHitCanvas.height;
        let maxX = -1;
        let maxY = -1;
        for (let y = 0; y < kyenoChibiHitCanvas.height; y += 1) {
            const rowOffset = y * kyenoChibiHitCanvas.width * 4;
            for (let x = 0; x < kyenoChibiHitCanvas.width; x += 1) {
                if (imageData.data[rowOffset + x * 4 + 3] <= kyenoChibiTickleAlphaThreshold) {
                    continue;
                }
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
        }

        const bounds = maxX < 0 ? null : { minX, minY, maxX, maxY };
        kyenoChibiVisibleBounds.set(pose, bounds);
        return bounds;
    }

    function kyenoChibiGetDialogueHeadEdges(pose) {
        if (kyenoChibiDialogueHeadEdges.has(pose)) {
            return kyenoChibiDialogueHeadEdges.get(pose);
        }

        const image = kyenoChibiPreloadedFrames[pose];
        if (!image?.complete || !image.naturalWidth || !image.naturalHeight) {
            return null;
        }

        const bounds = kyenoChibiGetVisibleBounds(pose);
        if (!bounds) {
            kyenoChibiDialogueHeadEdges.set(pose, null);
            return null;
        }

        if (!kyenoChibiDrawHitCanvas(pose)) {
            return null;
        }

        const y = Math.round(bounds.minY + (bounds.maxY - bounds.minY) * kyenoChibiDialogueEarLevel);
        const row = kyenoChibiHitContext.getImageData(0, y, image.naturalWidth, 1).data;
        let minX = image.naturalWidth;
        let maxX = -1;
        for (let x = 0; x < image.naturalWidth; x += 1) {
            if (row[x * 4 + 3] <= kyenoChibiTickleAlphaThreshold) {
                continue;
            }
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
        }

        const edges = maxX < 0 ? null : { minX, maxX, y };
        kyenoChibiDialogueHeadEdges.set(pose, edges);
        return edges;
    }

    function kyenoChibiGetSleepingZAnchor() {
        const pose = 'sleeping05';
        if (kyenoChibiSleepingZAnchors.has(pose)) {
            return kyenoChibiSleepingZAnchors.get(pose);
        }

        const image = kyenoChibiPreloadedFrames[pose];
        if (!image?.complete || !image.naturalWidth || !image.naturalHeight) {
            return kyenoChibiSleepingZAnchorFallback;
        }

        const bounds = kyenoChibiGetVisibleBounds(pose);
        if (!bounds || !kyenoChibiDrawHitCanvas(pose)) {
            kyenoChibiSleepingZAnchors.set(pose, kyenoChibiSleepingZAnchorFallback);
            return kyenoChibiSleepingZAnchorFallback;
        }

        const bandBottom = Math.round(
            bounds.minY + (bounds.maxY - bounds.minY) * kyenoChibiSleepingZBandRatio,
        );
        const bandHeight = bandBottom - bounds.minY + 1;
        const pixels = kyenoChibiHitContext.getImageData(
            0,
            bounds.minY,
            image.naturalWidth,
            bandHeight,
        ).data;
        let maxX = -1;

        for (let y = 0; y < bandHeight; y += 1) {
            const rowOffset = y * image.naturalWidth * 4;
            for (let x = 0; x < image.naturalWidth; x += 1) {
                if (
                    pixels[rowOffset + x * 4 + 3] > kyenoChibiTickleAlphaThreshold
                    && x > maxX
                ) {
                    maxX = x;
                }
            }
        }

        let anchorY = -1;
        const anchorBandLeft = Math.max(
            0,
            maxX - Math.round(image.naturalWidth * kyenoChibiSleepingZAnchorWidthRatio) + 1,
        );
        for (let y = 0; y < bandHeight; y += 1) {
            const rowOffset = y * image.naturalWidth * 4;
            for (let x = anchorBandLeft; x <= maxX; x += 1) {
                if (pixels[rowOffset + x * 4 + 3] > kyenoChibiTickleAlphaThreshold) {
                    anchorY = bounds.minY + y;
                }
            }
        }

        const anchor = maxX < 0 || anchorY < 0 ? null : { x: maxX, y: anchorY };
        kyenoChibiSleepingZAnchors.set(pose, anchor);
        return anchor;
    }

    function kyenoChibiPositionDialogueBesideSleepingZ() {
        const anchor = kyenoChibiGetSleepingZAnchor();
        const image = kyenoChibiPreloadedFrames.sleeping05;
        const imageWidth = image?.naturalWidth || kyenoChibiCanvasSize;
        const imageHeight = image?.naturalHeight || kyenoChibiCanvasSize;
        if (!anchor) {
            return false;
        }

        const rootRect = kyenoChibiRoot.getBoundingClientRect();
        const spriteRect = kyenoChibiSprite.getBoundingClientRect();
        if (!rootRect.width || !rootRect.height || !spriteRect.width || !spriteRect.height) {
            return false;
        }
        const minDialogueWidth = window.innerWidth <= 400 ? 72 : 80;
        const maxDialogueWidth = kyenoChibiSleepingDialogueActive
            ? kyenoChibiGetSleepingDialogueWidth()
            : Math.min(460, window.innerWidth - 32);
        const anchorLeft = spriteRect.left + anchor.x * spriteRect.width / imageWidth;
        const maxLeft = window.innerWidth - 16 - minDialogueWidth * 0.75;
        const dialogueLeft = Math.max(16, Math.min(
            window.innerWidth - 16,
            Math.min(anchorLeft + kyenoChibiDialogueGap, maxLeft),
        ));
        const availableDialogueWidth = (window.innerWidth - 16 - dialogueLeft) / 0.75;
        if (availableDialogueWidth < 180) {
            return false;
        }

        kyenoChibiSetDialogueBesideSleepingZ(true);
        const landingDialogueWidth = kyenoChibiGetExpectedLandingDialogueWidth();
        const landingDialogueWidthLimit = kyenoChibiSleepingDialogueActive
            ? kyenoChibiSleepingDialoguePreferredWidth
            : landingDialogueWidth;
        const dialogueWidth = Math.max(
            minDialogueWidth,
            Math.min(
                kyenoChibiSleepingDialogueActive
                    ? kyenoChibiSleepingDialoguePreferredWidth
                    : kyenoChibiDialoguePreferredWidth,
                maxDialogueWidth,
                availableDialogueWidth,
                landingDialogueWidthLimit,
            ),
        );
        const landingDialogueFontSize = kyenoChibiGetDialogueFontSize(landingDialogueWidth);
        const anchorY = spriteRect.top + anchor.y * spriteRect.height / imageHeight;
        const dialogueBottom = anchorY + kyenoChibiDialogueGap;

        kyenoChibiSetDialogueSize(dialogueWidth, landingDialogueFontSize);
        kyenoChibiDialogue.style.setProperty(
            '--kyeno-chibi-dialogue-sleeping-z-left',
            `${dialogueLeft - rootRect.left}px`,
        );
        kyenoChibiDialogue.style.setProperty(
            '--kyeno-chibi-dialogue-sleeping-z-bottom',
            `${rootRect.bottom - dialogueBottom}px`,
        );
        kyenoChibiUpdateDialogueCorner();
        return true;
    }

    function kyenoChibiCanStartTickle() {
        if (kyenoChibiTicklePlaying) {
            return false;
        }
        const pose = kyenoChibiSprite.dataset.pose;
        if (kyenoChibiPhase === 'INITIAL_BUBBLE_IDLE') {
            return pose.startsWith('sleeping');
        }
        if (kyenoChibiPhase === 'FINAL_SITTING') {
            return ['sittingOpen', 'sittingClosed', 'sittingLazy'].includes(pose);
        }
        return (
            ['POST_FALL_SLEEPING_INTRO', 'POST_FALL_SLEEPING_IDLE'].includes(kyenoChibiPhase)
            && pose.startsWith('sleeping')
        );
    }

    function kyenoChibiIsValidTicklePoint(clientX, clientY) {
        if (!kyenoChibiTicklePlaying && !kyenoChibiCanStartTickle()) {
            return false;
        }

        const pose = kyenoChibiSprite.dataset.pose;
        const bounds = kyenoChibiGetVisibleBounds(pose);
        const image = kyenoChibiPreloadedFrames[pose];
        if (!bounds || !image?.naturalWidth || !image.naturalHeight) {
            return false;
        }

        const rect = kyenoChibiSprite.getBoundingClientRect();
        const scale = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
        if (!scale) {
            return false;
        }
        const drawnWidth = image.naturalWidth * scale;
        const drawnHeight = image.naturalHeight * scale;
        const imageLeft = rect.left + (rect.width - drawnWidth) / 2;
        const imageTop = rect.top + (rect.height - drawnHeight) / 2;
        const imageX = Math.floor((clientX - imageLeft) / scale);
        const imageY = Math.floor((clientY - imageTop) / scale);
        if (imageX < 0 || imageY < 0 || imageX >= image.naturalWidth || imageY >= image.naturalHeight) {
            return false;
        }

        const boundsWidth = bounds.maxX - bounds.minX + 1;
        const boundsHeight = bounds.maxY - bounds.minY + 1;
        const centerX = bounds.minX + boundsWidth / 2;
        const centerY = bounds.minY + boundsHeight / 2;
        const radiusX = boundsWidth * kyenoChibiTickleHitboxRadiusX;
        const radiusY = boundsHeight * kyenoChibiTickleHitboxRadiusY;
        const normalizedX = (imageX - centerX) / radiusX;
        const normalizedY = (imageY - centerY) / radiusY;
        if (normalizedX ** 2 + normalizedY ** 2 > 1) {
            return false;
        }

        if (kyenoChibiHitCanvasPose !== pose && !kyenoChibiDrawHitCanvas(pose)) {
            return false;
        }
        return kyenoChibiHitContext.getImageData(imageX, imageY, 1, 1).data[3] > kyenoChibiTickleAlphaThreshold;
    }

    function kyenoChibiDuration(milliseconds) {
        return kyenoChibiReducedMotion.matches
            ? Math.max(90, Math.round(milliseconds * 0.35))
            : milliseconds;
    }

    function kyenoChibiWait(milliseconds, signal) {
        return new Promise((resolve) => {
            if (signal.aborted) {
                resolve(false);
                return;
            }

            let timer;
            const finish = (completed) => {
                window.clearTimeout(timer);
                signal.removeEventListener('abort', handleAbort);
                resolve(completed);
            };
            const handleAbort = () => finish(false);

            timer = window.setTimeout(() => finish(true), milliseconds);
            signal.addEventListener('abort', handleAbort, { once: true });
        });
    }

    async function kyenoChibiPlayFrames(frames, signal, minimumFirstFrameDurationMs = 0, onFrame = null) {
        for (const [index, [pose, milliseconds]] of frames.entries()) {
            if (signal.aborted) {
                return false;
            }
            kyenoChibiSetPose(pose);
            onFrame?.(pose, index);
            const frameDuration = Math.max(
                kyenoChibiDuration(milliseconds),
                index === 0 ? minimumFirstFrameDurationMs : 0,
            );
            if (!await kyenoChibiWait(frameDuration, signal)) {
                return false;
            }
        }
        return true;
    }

    async function kyenoChibiShowDialogueDuringFrames(message, frames, signal, displayDurationMs = null) {
        const dialogueStartedAt = window.performance.now();
        const dialogueReveal = kyenoChibiSetDialogue(message, signal);
        const dialogueHide = displayDurationMs === null
            ? null
            : (async () => {
                if (!await kyenoChibiWait(
                    Math.max(0, displayDurationMs - (window.performance.now() - dialogueStartedAt)),
                    signal,
                )) {
                    return false;
                }
                if (!await dialogueReveal) {
                    return false;
                }
                kyenoChibiSetDialogue('');
                return true;
            })();

        if (!await kyenoChibiPlayFrames(frames, signal)) {
            return false;
        }
        if (!await dialogueReveal) {
            return false;
        }
        if (dialogueHide) {
            return dialogueHide;
        }
        return kyenoChibiWait(Math.max(0, 4000 - (window.performance.now() - dialogueStartedAt)), signal);
    }

    function kyenoChibiFollowBubble() {
        if (kyenoChibiPhase !== 'INITIAL_BUBBLE_IDLE') {
            kyenoChibiFollowFrame = null;
            return;
        }
        if (document.hidden) {
            kyenoChibiFollowFrame = window.requestAnimationFrame(kyenoChibiFollowBubble);
            return;
        }

        const fieldRect = kyenoChibiBubbleField.getBoundingClientRect();
        const clusterRect = kyenoChibiCluster.getBoundingClientRect();
        const characterRect = kyenoChibiRoot.getBoundingClientRect();
        const characterHeight = characterRect.height || characterRect.width;
        const characterWidth = characterRect.width;
        const characterLeft = clusterRect.left - fieldRect.left + (clusterRect.width - characterWidth) / 2;
        const circleRadius = clusterRect.width / 2;
        const horizontalOffset = characterLeft + characterWidth / 2
            - (clusterRect.left - fieldRect.left + circleRadius);
        const surfaceOffset = circleRadius - Math.sqrt(Math.max(0, circleRadius ** 2 - horizontalOffset ** 2));
        const characterTop = clusterRect.top - fieldRect.top + surfaceOffset - characterHeight + characterHeight * 0.1;
        kyenoChibiRoot.style.left = `${characterLeft}px`;
        kyenoChibiRoot.style.top = `${characterTop}px`;

        if (!window.matchMedia('(max-width: 650px)').matches || !kyenoChibiPositionDialogueLeft()) {
            kyenoChibiSetDialogueSide(false);
            kyenoChibiSetDialogueUpperRight(false);
            kyenoChibiSetDialogueAbove(true);
            if (!kyenoChibiPositionDialogueBesideSleepingZ()) {
                kyenoChibiSetDialogueBesideSleepingZ(false);
                const fallbackDialogueWidth = Math.min(
                    kyenoChibiSleepingDialogueActive
                        ? kyenoChibiGetSleepingDialogueWidth()
                        : window.innerWidth <= 650 ? 240 : kyenoChibiDialoguePreferredWidth,
                    kyenoChibiSleepingDialogueActive
                        ? kyenoChibiSleepingDialoguePreferredWidth
                        : window.innerWidth - 32,
                );
                kyenoChibiPositionDialogueAbove(
                    fallbackDialogueWidth,
                    kyenoChibiGetDialogueFontSize(kyenoChibiGetExpectedLandingDialogueWidth()),
                );
            }
        }
        kyenoChibiFollowFrame = window.requestAnimationFrame(kyenoChibiFollowBubble);
    }

    function kyenoChibiDetachFromBubble() {
        const characterRect = kyenoChibiRoot.getBoundingClientRect();
        const homeRect = kyenoChibiHome.getBoundingClientRect();
        const initialCharacterLeft = characterRect.left - homeRect.left;
        const fallDistanceY = Math.max(0, homeRect.bottom - characterRect.bottom);
        kyenoChibiLandingLeft = Math.max(
            0,
            Math.min(
                kyenoChibiHome.clientWidth - characterRect.width,
                initialCharacterLeft + 18,
            ),
        );
        const fallDistanceX = kyenoChibiLandingLeft - initialCharacterLeft;
        kyenoChibiRoot.style.left = `${initialCharacterLeft}px`;
        kyenoChibiRoot.style.top = `${characterRect.top - homeRect.top}px`;
        kyenoChibiRoot.style.right = 'auto';
        kyenoChibiRoot.style.bottom = 'auto';
        kyenoChibiRoot.style.transform = 'none';
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-fall-distance-x', `${fallDistanceX}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-fall-distance-y', `${fallDistanceY}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-fall-distance-y-48', `${fallDistanceY * 0.48}px`);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-fall-distance-y-76', `${fallDistanceY * 0.76}px`);
        kyenoChibiShadow.style.left = `${kyenoChibiLandingLeft + characterRect.width / 2}px`;
        kyenoChibiShadow.style.bottom = '0';
        kyenoChibiShadow.style.width = `${characterRect.width * 0.74}px`;
        kyenoChibiShadow.style.height = `${Math.max(14, characterRect.width * 0.085)}px`;
        kyenoChibiShadow.classList.add('is-visible');
        kyenoChibiHome.append(kyenoChibiShadow);
        kyenoChibiRoot.classList.add('kyeno-chibi--detached');
        kyenoChibiHome.append(kyenoChibiRoot);

        if (kyenoChibiFollowFrame !== null) {
            window.cancelAnimationFrame(kyenoChibiFollowFrame);
            kyenoChibiFollowFrame = null;
        }
    }

    function kyenoChibiSetLandingPosition() {
        kyenoChibiSetDialogueBesideSleepingZ(false);
        const characterWidth = kyenoChibiRoot.getBoundingClientRect().width;
        const landingLeft = Math.max(0, Math.min(
            kyenoChibiHome.clientWidth - characterWidth - 16,
            kyenoChibiLandingLeft,
        ));
        kyenoChibiRoot.style.left = `${landingLeft}px`;
        kyenoChibiRoot.style.top = 'auto';
        kyenoChibiRoot.style.bottom = '0';
        kyenoChibiShadow.style.left = `${landingLeft + characterWidth / 2}px`;

        if (window.innerWidth <= 650) {
            if (!kyenoChibiPositionDialogueLeft()) {
                kyenoChibiSetDialogueSide(false);
                kyenoChibiSetDialogueUpperRight(false);
                kyenoChibiSetDialogueAbove(true);
                kyenoChibiPositionDialogueAbove();
            }
            return;
        }

        kyenoChibiSetDialogueAbove(false);
        kyenoChibiSetDialogueUpperRight(true);
        kyenoChibiSetDialogueSide(false);
        kyenoChibiSetDialogueSize(kyenoChibiGetLandingDialogueWidth(characterWidth, landingLeft));
    }

    async function kyenoChibiRunSleepingIdle(signal) {
        while (!signal.aborted) {
            if (!await kyenoChibiPlayFrames(kyenoChibiSleepingIdle, signal)) {
                return;
            }
        }
    }

    async function kyenoChibiRunInitialSleeping(signal, showIntroductionDialogue = false) {
        if (showIntroductionDialogue) {
            if (!await kyenoChibiShowDialogueDuringFrames(
                window.matchMedia('(max-width: 650px)').matches
                    ? kyenoChibiMobileIntroductionDialogue
                    : kyenoChibiIntroductionDialogue,
                kyenoChibiSleepingIntro,
                signal,
            )) {
                return;
            }
        } else if (!await kyenoChibiPlayFrames(kyenoChibiSleepingIntro, signal)) {
            return;
        }

        await Promise.all([
            kyenoChibiShowSleepingDialogue(signal),
            kyenoChibiRunSleepingIdle(signal),
        ]);
    }

    async function kyenoChibiRunInitialIntroduction(signal) {
        const dialogueReveal = kyenoChibiSetDialogue(kyenoChibiInitialDialogue, signal);
        if (!await kyenoChibiPlayFrames(kyenoChibiInitialIntroductionFrames, signal, 1600)) {
            return;
        }
        if (!await dialogueReveal) {
            return;
        }

        await kyenoChibiRunInitialSleeping(signal, true);
    }

    function kyenoChibiWakeTickleLoop() {
        if (kyenoChibiTickleWaiter) {
            const wake = kyenoChibiTickleWaiter;
            kyenoChibiTickleWaiter = null;
            wake();
        }
    }

    function kyenoChibiWaitForTickleMovement(signal) {
        if (signal.aborted || kyenoChibiTickleEnded) {
            return Promise.resolve(false);
        }
        if (window.performance.now() - kyenoChibiTickleLastMoveAt <= 180) {
            return Promise.resolve(true);
        }

        return new Promise((resolve) => {
            const finish = (moved) => {
                signal.removeEventListener('abort', handleAbort);
                if (kyenoChibiTickleWaiter === wake) {
                    kyenoChibiTickleWaiter = null;
                }
                resolve(moved);
            };
            const handleAbort = () => finish(false);
            const wake = () => finish(true);
            kyenoChibiTickleWaiter = wake;
            signal.addEventListener('abort', handleAbort, { once: true });
        });
    }

    function kyenoChibiResetTickleCandidate() {
        kyenoChibiTickleCandidate = null;
    }

    function kyenoChibiEndTickle() {
        if (!kyenoChibiTicklePlaying || kyenoChibiTickleEnded) {
            return;
        }
        kyenoChibiTickleEnded = true;
        kyenoChibiResetTickleCandidate();
        kyenoChibiWakeTickleLoop();
    }

    function kyenoChibiRememberTickleClick(event) {
        kyenoChibiTickleClickPoint = { x: event.clientX, y: event.clientY };
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = window.setTimeout(() => {
            kyenoChibiTickleClickPoint = null;
            kyenoChibiTickleClickTimer = null;
        }, 750);
    }

    function kyenoChibiStartTickle(event, pointerMode) {
        if (!kyenoChibiCanStartTickle()) {
            return;
        }

        kyenoChibiTickleReplacesSleepingDialogue = kyenoChibiSleepingDialogueActive;
        kyenoChibiTicklePlaying = true;
        kyenoChibiTickleEnded = false;
        kyenoChibiTickleResumePhase = kyenoChibiPhase;
        kyenoChibiTickleResumePose = kyenoChibiSprite.dataset.pose;
        kyenoChibiTickleResumeShockEligible = kyenoChibiShockEligible;
        kyenoChibiTicklePointerId = event.pointerId;
        kyenoChibiTicklePointerMode = pointerMode;
        kyenoChibiTickleLastPointer = { x: event.clientX, y: event.clientY };
        kyenoChibiTickleLastMoveAt = window.performance.now();
        if (pointerMode === 'press') {
            kyenoChibiRememberTickleClick(event);
        }
        kyenoChibiResetTickleCandidate();
        kyenoChibiShockEligible = false;
        kyenoChibiActiveController.abort();
        kyenoChibiActiveController = new AbortController();
        kyenoChibiTickleDialogueTransition = kyenoChibiTickleReplacesSleepingDialogue
            ? kyenoChibiTransitionDialogueText(
                kyenoChibiTickleDialogue,
                kyenoChibiActiveController.signal,
            )
            : Promise.resolve(true);
        if (!kyenoChibiTickleReplacesSleepingDialogue) {
            kyenoChibiSetDialogue('');
        }
        void kyenoChibiRunTickle(kyenoChibiActiveController.signal);
    }

    async function kyenoChibiResumeAfterTickle(showBubbleDialogue = false) {
        const resumePhase = kyenoChibiTickleResumePhase;
        const resumePose = kyenoChibiTickleResumePose;
        const restoreSleepingDialogue = kyenoChibiTickleReplacesSleepingDialogue;
        const resumeShockEligible = kyenoChibiTickleResumeShockEligible;
        kyenoChibiTicklePointerId = null;
        kyenoChibiTicklePointerMode = null;
        kyenoChibiTickleLastPointer = null;
        kyenoChibiTickleLastMoveAt = 0;
        kyenoChibiTickleClickPoint = null;
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = null;
        kyenoChibiResetTickleCandidate();

        if (restoreSleepingDialogue) {
            const restoreController = new AbortController();
            kyenoChibiActiveController = restoreController;
            if (!await kyenoChibiTransitionDialogueText(
                kyenoChibiSleepingDialogue,
                restoreController.signal,
            )) {
                return;
            }
            if (restoreController.signal.aborted) {
                return;
            }

            kyenoChibiTicklePlaying = false;
            kyenoChibiTickleEnded = false;
            kyenoChibiTickleResumePhase = null;
            kyenoChibiTickleResumePose = null;
            kyenoChibiTickleReplacesSleepingDialogue = false;
            kyenoChibiTickleResumeShockEligible = false;
            kyenoChibiTickleDialogueTransition = Promise.resolve(true);
            kyenoChibiSetPhase(resumePhase);
            kyenoChibiShockEligible = resumeShockEligible;
            if (resumePhase === 'INITIAL_BUBBLE_IDLE') {
                void kyenoChibiRunSleepingIdle(restoreController.signal);
            } else if (resumePhase === 'POST_FALL_SLEEPING_IDLE') {
                await kyenoChibiRunPostFallSleeping(true, true);
            }
            return;
        }

        kyenoChibiTicklePlaying = false;
        kyenoChibiTickleEnded = false;
        kyenoChibiTickleResumePhase = null;
        kyenoChibiTickleResumePose = null;
        kyenoChibiTickleReplacesSleepingDialogue = false;
        kyenoChibiTickleResumeShockEligible = false;
        kyenoChibiTickleDialogueTransition = Promise.resolve(true);
        kyenoChibiSetDialogue('');

        if (resumePhase === 'INITIAL_BUBBLE_IDLE') {
            kyenoChibiSetPhase('INITIAL_BUBBLE_IDLE');
            kyenoChibiActiveController = new AbortController();
            void kyenoChibiRunInitialSleeping(kyenoChibiActiveController.signal, showBubbleDialogue);
            return;
        }
        if (resumePhase === 'FINAL_SITTING') {
            kyenoChibiSetPhase('FINAL_SITTING');
            kyenoChibiActiveController = new AbortController();
            const resumeIndex = Math.max(
                1,
                kyenoChibiFinalSittingFrames.findIndex(([pose]) => pose === resumePose),
            );
            if (await kyenoChibiPlayFrames(
                kyenoChibiFinalSittingFrames.slice(resumeIndex),
                kyenoChibiActiveController.signal,
            )) {
                await kyenoChibiRunPostFallSleeping();
            }
            return;
        }
        if (['POST_FALL_SLEEPING_INTRO', 'POST_FALL_SLEEPING_IDLE'].includes(resumePhase)) {
            await kyenoChibiRunPostFallSleeping();
        }
    }

    async function kyenoChibiRunTickle(signal) {
        kyenoChibiSetPhase('TICKLE_START');
        kyenoChibiSetPose('tickle01');
        if (!await kyenoChibiWait(kyenoChibiDuration(500), signal)) {
            return;
        }

        kyenoChibiSetPhase('TICKLE_LOOP');
        let frameIndex = 0;
        let tickleLaughingDialogueStarted = false;
        let tickleLaughingDialogueEnded = false;
        while (!signal.aborted && !kyenoChibiTickleEnded) {
            if (!await kyenoChibiWaitForTickleMovement(signal)) {
                break;
            }
            if (kyenoChibiTickleEnded) {
                break;
            }
            kyenoChibiSetPose(kyenoChibiTickleLoopFrames[frameIndex % kyenoChibiTickleLoopFrames.length]);
            frameIndex += 1;
            if (!tickleLaughingDialogueStarted) {
                tickleLaughingDialogueStarted = true;
                kyenoChibiTickleDialogueTransition = kyenoChibiTickleDialogueTransition.then(
                    (dialogueTransitionCompleted) => {
                        if (!dialogueTransitionCompleted || signal.aborted || tickleLaughingDialogueEnded) {
                            return false;
                        }
                        return kyenoChibiTransitionDialogueText(
                            kyenoChibiTickleLaughingDialogue,
                            signal,
                        );
                    },
                );
            }
            if (!await kyenoChibiWait(kyenoChibiDuration(220), signal)) {
                return;
            }
        }
        if (signal.aborted) {
            return;
        }

        kyenoChibiSetPhase('TICKLE_END');
        kyenoChibiSetPose('tickle04');
        if (tickleLaughingDialogueStarted) {
            tickleLaughingDialogueEnded = true;
            kyenoChibiTickleDialogueTransition = kyenoChibiTransitionDialogueText(
                kyenoChibiTickleDialogue,
                signal,
            );
        }
        if (!await kyenoChibiWait(kyenoChibiDuration(500), signal)) {
            return;
        }

        kyenoChibiSetPhase('TICKLE_REACTION');
        if (!kyenoChibiGiantBubblePopped && kyenoChibiCluster.isConnected) {
            const shockStartedAt = window.performance.now();
            const dialogueReveal = kyenoChibiTickleReplacesSleepingDialogue
                ? kyenoChibiTickleDialogueTransition
                : kyenoChibiSetDialogue(kyenoChibiTickleDialogue, signal);
            if (!await kyenoChibiPlayFrames([kyenoChibiShockFrames[1]], signal)) {
                return;
            }
            const remainingShockDuration = Math.max(0, 1000 - (window.performance.now() - shockStartedAt));
            if (remainingShockDuration > 0 && !await kyenoChibiWait(remainingShockDuration, signal)) {
                return;
            }
            if (!await dialogueReveal) {
                return;
            }
            await kyenoChibiResumeAfterTickle(true);
            return;
        } else {
            kyenoChibiSetPose('shock02');
            const dialogueReveal = kyenoChibiTickleReplacesSleepingDialogue
                ? kyenoChibiTickleDialogueTransition
                : kyenoChibiSetDialogue(kyenoChibiTickleDialogue, signal);
            if (!await kyenoChibiWait(2000, signal)) {
                return;
            }
            if (!await dialogueReveal) {
                return;
            }
        }
        await kyenoChibiResumeAfterTickle();
    }

    function kyenoChibiIsDialogueActionEvent(event) {
        return event.target instanceof Element
            && event.target.closest('.kyeno-chibi__dialogue-actions') !== null;
    }

    function kyenoChibiHandlePointerMove(event) {
        if (!event.isPrimary || document.hidden) {
            return;
        }

        if (!kyenoChibiTicklePlaying && kyenoChibiIsDialogueActionEvent(event)) {
            kyenoChibiResetTickleCandidate();
            return;
        }

        if (kyenoChibiTicklePlaying) {
            if (event.pointerId !== kyenoChibiTicklePointerId) {
                return;
            }
            if (kyenoChibiTickleEnded) {
                return;
            }
            if (!kyenoChibiIsValidTicklePoint(event.clientX, event.clientY)) {
                kyenoChibiEndTickle();
                return;
            }
            if (kyenoChibiTickleLastPointer) {
                const distance = Math.hypot(
                    event.clientX - kyenoChibiTickleLastPointer.x,
                    event.clientY - kyenoChibiTickleLastPointer.y,
                );
                if (distance >= 1) {
                    kyenoChibiTickleLastMoveAt = window.performance.now();
                    kyenoChibiWakeTickleLoop();
                }
            }
            kyenoChibiTickleLastPointer = { x: event.clientX, y: event.clientY };
            return;
        }

        if (!kyenoChibiCanStartTickle() || !kyenoChibiIsValidTicklePoint(event.clientX, event.clientY)) {
            kyenoChibiResetTickleCandidate();
            return;
        }
        if (!kyenoChibiTickleCandidate || kyenoChibiTickleCandidate.pointerId !== event.pointerId) {
            kyenoChibiTickleCandidate = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                lastX: event.clientX,
                lastY: event.clientY,
                minX: event.clientX,
                maxX: event.clientX,
                minY: event.clientY,
                maxY: event.clientY,
                distance: 0,
            };
            return;
        }

        const candidate = kyenoChibiTickleCandidate;
        candidate.distance += Math.hypot(event.clientX - candidate.lastX, event.clientY - candidate.lastY);
        candidate.lastX = event.clientX;
        candidate.lastY = event.clientY;
        candidate.minX = Math.min(candidate.minX, event.clientX);
        candidate.maxX = Math.max(candidate.maxX, event.clientX);
        candidate.minY = Math.min(candidate.minY, event.clientY);
        candidate.maxY = Math.max(candidate.maxY, event.clientY);
        if (
            candidate.distance >= kyenoChibiTickleMovementThreshold
            && candidate.maxX - candidate.minX >= kyenoChibiTickleAxisThreshold
            && candidate.maxY - candidate.minY >= kyenoChibiTickleAxisThreshold
        ) {
            kyenoChibiStartTickle(event, 'hover');
        }
    }

    function kyenoChibiHandlePointerDown(event) {
        if (!event.isPrimary || event.button !== 0) {
            return;
        }
        if (kyenoChibiIsDialogueActionEvent(event)) {
            return;
        }
        if (kyenoChibiTicklePlaying) {
            if (kyenoChibiIsValidTicklePoint(event.clientX, event.clientY)) {
                kyenoChibiRememberTickleClick(event);
            }
            return;
        }
        if (!kyenoChibiCanStartTickle()) {
            return;
        }
        if (kyenoChibiIsValidTicklePoint(event.clientX, event.clientY)) {
            kyenoChibiStartTickle(event, 'press');
        }
    }

    function kyenoChibiHandlePointerUp(event) {
        if (
            kyenoChibiTicklePlaying
            && kyenoChibiTicklePointerMode === 'press'
            && event.pointerId === kyenoChibiTicklePointerId
        ) {
            kyenoChibiEndTickle();
            kyenoChibiTicklePointerId = null;
            kyenoChibiTicklePointerMode = null;
            kyenoChibiTickleLastPointer = null;
        }
    }

    function kyenoChibiHandlePointerCancel(event) {
        if (kyenoChibiTicklePlaying && event.pointerId === kyenoChibiTicklePointerId) {
            kyenoChibiEndTickle();
            kyenoChibiTicklePointerId = null;
            kyenoChibiTicklePointerMode = null;
            kyenoChibiTickleLastPointer = null;
            kyenoChibiTickleClickPoint = null;
            window.clearTimeout(kyenoChibiTickleClickTimer);
            kyenoChibiTickleClickTimer = null;
        }
    }

    function kyenoChibiHandleClick(event) {
        if (!kyenoChibiTickleClickPoint || event.detail === 0) {
            return;
        }
        const distance = Math.hypot(
            event.clientX - kyenoChibiTickleClickPoint.x,
            event.clientY - kyenoChibiTickleClickPoint.y,
        );
        if (distance > 24) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        kyenoChibiTickleClickPoint = null;
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = null;
    }

    function kyenoChibiHandlePointerOut(event) {
        if (event.relatedTarget !== null) {
            return;
        }
        kyenoChibiResetTickleCandidate();
        if (kyenoChibiTicklePlaying) {
            kyenoChibiEndTickle();
        }
        kyenoChibiTicklePointerId = null;
        kyenoChibiTicklePointerMode = null;
        kyenoChibiTickleLastPointer = null;
        kyenoChibiTickleClickPoint = null;
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = null;
    }

    function kyenoChibiCancelTickle() {
        if (!kyenoChibiTicklePlaying) {
            return;
        }
        kyenoChibiTicklePlaying = false;
        kyenoChibiTickleEnded = true;
        kyenoChibiTickleResumePhase = null;
        kyenoChibiTickleResumePose = null;
        kyenoChibiTickleReplacesSleepingDialogue = false;
        kyenoChibiTickleResumeShockEligible = false;
        kyenoChibiTickleDialogueTransition = Promise.resolve(true);
        kyenoChibiTicklePointerId = null;
        kyenoChibiTicklePointerMode = null;
        kyenoChibiTickleLastPointer = null;
        kyenoChibiTickleLastMoveAt = 0;
        kyenoChibiTickleClickPoint = null;
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = null;
        kyenoChibiResetTickleCandidate();
        kyenoChibiSetDialogue('');
        kyenoChibiWakeTickleLoop();
    }

    async function kyenoChibiWalkToCorner(signal) {
        kyenoChibiSetPhase('WALKING');
        const walkDuration = kyenoChibiDuration(2800);
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-walk-duration', `${walkDuration}ms`);
        kyenoChibiShadow.style.setProperty('--kyeno-chibi-walk-duration', `${walkDuration}ms`);
        const destination = 16;
        kyenoChibiRoot.getBoundingClientRect();
        kyenoChibiRoot.style.left = `${destination}px`;
        kyenoChibiShadow.style.left = `${destination + kyenoChibiRoot.getBoundingClientRect().width / 2}px`;

        const frames = ['walkLeft', 'walkLeftPassing', 'walkRight', 'walkRightPassing'];
        let elapsed = 0;
        let index = 0;
        while (elapsed < walkDuration) {
            if (signal.aborted) {
                return false;
            }
            kyenoChibiSetPose(frames[index % frames.length]);
            index += 1;
            const frameDuration = Math.min(150, walkDuration - elapsed);
            if (!await kyenoChibiWait(frameDuration, signal)) {
                return false;
            }
            elapsed += frameDuration;
        }
        kyenoChibiRoot.style.left = `${destination}px`;
        if (window.innerWidth <= 650) {
            kyenoChibiPositionDialogueAbove();
        } else {
            kyenoChibiSetDialogueAbove(false);
            kyenoChibiSetDialogueSide(false);
        }
        return true;
    }

    async function kyenoChibiRunPostFallSleeping(skipInitialIntro = false, preserveSleepingDialogue = false) {
        while (true) {
            kyenoChibiShockEligible = false;
            if (!skipInitialIntro) {
                kyenoChibiSetPhase('POST_FALL_SLEEPING_INTRO');
                const introController = new AbortController();
                kyenoChibiActiveController = introController;
                if (!await kyenoChibiPlayFrames(
                    kyenoChibiSleepingIntro,
                    introController.signal,
                    0,
                    (pose) => {
                        if (
                            kyenoChibiHasPlayedShock
                            && !kyenoChibiPostShockSleepingComplete
                            && pose === 'sleeping01'
                        ) {
                            preserveSleepingDialogue = true;
                            void kyenoChibiShowSleepingDialogue(introController.signal);
                        }
                    },
                )) {
                    return;
                }
            }
            skipInitialIntro = false;

            if (kyenoChibiHasPlayedShock) {
                kyenoChibiPostShockSleepingComplete = true;
            }
            kyenoChibiPostFallSleepingReached = true;
            kyenoChibiSetPhase('POST_FALL_SLEEPING_IDLE');
            kyenoChibiShockEligible = kyenoChibiGiantBubblePopped
                && kyenoChibiPostFallSleepingReached
                && !kyenoChibiShockPlaying
                && (!kyenoChibiHasPlayedShock || kyenoChibiPostShockSleepingComplete);

            const idleController = new AbortController();
            kyenoChibiActiveController = idleController;
            const idleTasks = [kyenoChibiRunSleepingIdle(idleController.signal)];
            if (!preserveSleepingDialogue) {
                idleTasks.push(kyenoChibiShowSleepingDialogue(idleController.signal));
            }
            preserveSleepingDialogue = false;
            await Promise.all(idleTasks);

            if (kyenoChibiPhase !== 'SHOCK' || !kyenoChibiShockPlaying) {
                return;
            }

            const shockController = new AbortController();
            kyenoChibiActiveController = shockController;
            if (!await kyenoChibiPlayFrames([kyenoChibiShockFrames[0]], shockController.signal)) {
                return;
            }
            let startledDialogueReveal = Promise.resolve(true);
            let startledDialogueStartedAt = 0;
            if (!await kyenoChibiPlayFrames(
                [kyenoChibiShockFrames[1]],
                shockController.signal,
                0,
                () => {
                    startledDialogueStartedAt = window.performance.now();
                    startledDialogueReveal = kyenoChibiSetDialogue(
                        kyenoChibiStartledDialogue,
                        shockController.signal,
                        true,
                    );
                },
            )) {
                return;
            }
            if (!await startledDialogueReveal) {
                return;
            }
            const remainingDialogueDuration = Math.max(
                0,
                1000 - (window.performance.now() - startledDialogueStartedAt),
            );
            if (
                remainingDialogueDuration > 0
                && !await kyenoChibiWait(remainingDialogueDuration, shockController.signal)
            ) {
                return;
            }
            kyenoChibiSetDialogue('');
            kyenoChibiShockPlaying = false;
        }
    }

    async function kyenoChibiRunFallReaction(signal) {
        kyenoChibiSetDialogue('');
        const fallDuration = kyenoChibiFallingFrames.reduce(
            (total, [, milliseconds]) => total + kyenoChibiDuration(milliseconds),
            0,
        );
        kyenoChibiRoot.style.setProperty('--kyeno-chibi-fall-duration', `${fallDuration}ms`);
        kyenoChibiRoot.classList.add('kyeno-chibi--falling');
        if (!await kyenoChibiPlayFrames(kyenoChibiFallingFrames, signal)) {
            return;
        }
        if (!await kyenoChibiWait(80, signal)) {
            return;
        }

        kyenoChibiSetPhase('RECOVERY');
        kyenoChibiSetPose('recoveryLanding');
        kyenoChibiSetLandingPosition();
        if (!await kyenoChibiWait(kyenoChibiDuration(420), signal)) {
            return;
        }
        if (!await kyenoChibiPlayFrames(kyenoChibiRecoveryFrames, signal)) {
            return;
        }

        kyenoChibiSetPhase('ANGRY');
        if (!await kyenoChibiShowDialogueDuringFrames(
            kyenoChibiAngryDialogue,
            kyenoChibiAngryFrames,
            signal,
            1000,
        )) {
            return;
        }

        kyenoChibiSetPhase('FRIENDLY');
        if (!await kyenoChibiShowDialogueDuringFrames('If you want to make it up to me, we can be friends by hiring me!', kyenoChibiFriendlyFrames, signal)) {
            return;
        }

        kyenoChibiSetDialogue('');
        if (!await kyenoChibiWalkToCorner(signal)) {
            return;
        }
        kyenoChibiSetPhase('FINAL_SITTING');
        if (!await kyenoChibiPlayFrames(kyenoChibiFinalSittingFrames, signal)) {
            return;
        }
        await kyenoChibiRunPostFallSleeping();
    }

    function kyenoChibiHandleGiantBubblePop(event) {
        const ticklingInitialBubble = kyenoChibiTicklePlaying
            && kyenoChibiTickleResumePhase === 'INITIAL_BUBBLE_IDLE';
        if (
            event.detail?.cluster !== kyenoChibiCluster
            || kyenoChibiGiantBubblePopped
            || (kyenoChibiPhase !== 'INITIAL_BUBBLE_IDLE' && !ticklingInitialBubble)
        ) {
            return;
        }

        kyenoChibiCancelTickle();
        kyenoChibiGiantBubblePopped = true;
        kyenoChibiShockEligible = false;
        kyenoChibiActiveController.abort();
        kyenoChibiDetachFromBubble();
        kyenoChibiSetPhase('FALLING');
        kyenoChibiActiveController = new AbortController();
        void kyenoChibiRunFallReaction(kyenoChibiActiveController.signal);
    }

    function kyenoChibiHandleTechBubblePop() {
        if (
            !kyenoChibiGiantBubblePopped
            || !kyenoChibiPostFallSleepingReached
            || kyenoChibiPhase !== 'POST_FALL_SLEEPING_IDLE'
            || !kyenoChibiShockEligible
            || kyenoChibiShockPlaying
            || kyenoChibiTicklePlaying
        ) {
            return;
        }

        kyenoChibiShockEligible = false;
        kyenoChibiShockPlaying = true;
        kyenoChibiHasPlayedShock = true;
        kyenoChibiPostShockSleepingComplete = false;
        kyenoChibiActiveController.abort();
        kyenoChibiSetPhase('SHOCK');
    }

    kyenoChibiBubbleField.append(kyenoChibiRoot);
    kyenoChibiSetDialogue('');
    kyenoChibiRoot.hidden = false;
    kyenoChibiSetPhase('INITIAL_BUBBLE_IDLE');
    kyenoChibiSetPose('idleBubble01');
    kyenoChibiFollowBubble();
    kyenoChibiActiveController = new AbortController();
    void kyenoChibiRunInitialIntroduction(kyenoChibiActiveController.signal);
    const kyenoChibiPointerController = new AbortController();
    const kyenoChibiPointerOptions = { signal: kyenoChibiPointerController.signal };
    window.addEventListener('resize', () => {
        kyenoChibiUpdateDialogueCorner();
        kyenoChibiUpdateSleepingDialogueLayout();
    }, {
        ...kyenoChibiPointerOptions,
        passive: true,
    });
    document.addEventListener('pointermove', kyenoChibiHandlePointerMove, {
        ...kyenoChibiPointerOptions,
        passive: true,
    });
    document.addEventListener('pointerdown', kyenoChibiHandlePointerDown, {
        ...kyenoChibiPointerOptions,
        capture: true,
        passive: true,
    });
    document.addEventListener('pointerup', kyenoChibiHandlePointerUp, {
        ...kyenoChibiPointerOptions,
        capture: true,
    });
    document.addEventListener('pointercancel', kyenoChibiHandlePointerCancel, kyenoChibiPointerOptions);
    document.addEventListener('pointerout', kyenoChibiHandlePointerOut, {
        ...kyenoChibiPointerOptions,
        capture: true,
    });
    document.addEventListener('click', kyenoChibiHandleClick, {
        ...kyenoChibiPointerOptions,
        capture: true,
    });
    window.addEventListener('blur', () => {
        kyenoChibiResetTickleCandidate();
        if (kyenoChibiTicklePlaying) {
            kyenoChibiEndTickle();
        }
        kyenoChibiTickleClickPoint = null;
        window.clearTimeout(kyenoChibiTickleClickTimer);
        kyenoChibiTickleClickTimer = null;
    }, kyenoChibiPointerOptions);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            return;
        }
        kyenoChibiResetTickleCandidate();
        if (kyenoChibiTicklePlaying) {
            kyenoChibiEndTickle();
        }
    }, kyenoChibiPointerOptions);
    window.addEventListener('pagehide', (event) => {
        if (event.persisted) {
            return;
        }
        kyenoChibiPointerController.abort();
        kyenoChibiActiveController.abort();
        window.clearTimeout(kyenoChibiTickleClickTimer);
    }, { ...kyenoChibiPointerOptions, once: true });
    document.addEventListener('kyeno:tech-stack-pop', kyenoChibiHandleGiantBubblePop);
    document.addEventListener('kyeno:tech-bubble-pop', kyenoChibiHandleTechBubblePop);
}, { once: true });
