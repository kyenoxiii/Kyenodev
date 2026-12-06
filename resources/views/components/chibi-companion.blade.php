<div class="kyeno-chibi" data-kyeno-chibi data-asset-base="{{ asset('Images/chibi') }}" data-state="INITIAL_BUBBLE_IDLE" hidden>
    <span class="kyeno-chibi__shadow" aria-hidden="true"></span>
    <img
        class="kyeno-chibi__image"
        src="{{ asset('Images/chibi/sleeping/sleeping_01.png') }}"
        alt=""
        draggable="false"
        fetchpriority="high"
    >
    <div class="kyeno-chibi__dialogue" role="status" aria-live="polite">
        <span class="kyeno-chibi__dialogue-text">Hello! I'm Kyle Guillano.</span>
        <div class="kyeno-chibi__dialogue-actions" aria-label="Sleeping dialogue options" hidden>
            <button class="kyeno-chibi__dialogue-action nav-link" type="button" disabled>Ask KYENO</button>
            <button class="kyeno-chibi__dialogue-action nav-link" type="button" data-typing-test-open aria-haspopup="dialog" aria-controls="kyeno-typing-modal">Typing Test</button>
        </div>
    </div>
</div>
