<div id="kyeno-typing-modal" class="kyeno-typing-modal" hidden>
    <section class="kyeno-typing-stage" role="dialog" aria-modal="true" aria-labelledby="typing-title">
        <button class="close" type="button" data-typing-close aria-label="Close Typing Test">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12"></path>
            </svg>
        </button>
        <div class="kyeno-typing-app" data-typing-test>
            <header class="head">
                <h1 id="typing-title">Typing Test</h1>
            </header>
            <section class="controls glass" aria-label="Test settings">
                <div class="seg" id="typing-levels" role="group" aria-label="Difficulty">
                    <button class="active" data-level="easy" type="button">Easy</button>
                    <button data-level="medium" type="button">Medium</button>
                    <button data-level="hard" type="button">Hard</button>
                </div>
                <button class="tog" id="typing-sound" type="button" aria-pressed="false">
                    <span class="sw" aria-hidden="true"></span>Sound
                </button>
            </section>
            <p class="muted lvl-desc" id="typing-description"></p>
            <section class="stats" aria-live="polite">
                <div class="stat glass"><span id="typing-speed-label">WPM</span><b id="typing-speed">0</b></div>
                <div class="stat glass"><span>Accuracy</span><b id="typing-accuracy">100%</b></div>
                <div class="stat glass"><span>Errors</span><b id="typing-errors">0</b></div>
                <div class="stat glass"><span>Correct chars</span><b id="typing-correct">0</b></div>
                <div class="stat glass"><span>Consistency</span><b id="typing-consistency">–</b></div>
            </section>
            <div class="arena glass" id="typing-arena" tabindex="0" role="textbox" aria-label="Typing passage. Focus here and type the displayed text.">
                <div class="text" id="typing-passage"></div>
                <div class="hint" id="typing-hint">Start typing · Esc for restart options</div>
            </div>
            <div class="kb-wrap">
                <div class="kb glass" id="typing-keyboard" aria-hidden="true"></div>
            </div>
        </div>
        <div class="modal" id="typing-results" hidden>
            <section class="sheet glass" role="dialog" aria-modal="true" aria-labelledby="typing-result-title">
                <p class="eyebrow" id="typing-result-level">EASY · COMPLETED</p>
                <h2 id="typing-result-title">Results</h2>
                <div class="rhero">
                    <div class="ring">
                        <svg viewBox="0 0 120 120" aria-hidden="true">
                            <circle class="rt" cx="60" cy="60" r="52"></circle>
                            <circle class="rf" id="typing-ring-fill" cx="60" cy="60" r="52"></circle>
                        </svg>
                        <div><b id="typing-result-speed">0</b><span id="typing-result-unit">WPM</span></div>
                    </div>
                    <div>
                        <span class="pbflag" id="typing-personal-best" hidden>New personal best</span>
                        <p class="sum" id="typing-summary">Your result is ready.</p>
                    </div>
                </div>
                <div class="rgrid" id="typing-result-grid"></div>
                <div class="cta">
                    <button class="btn primary" id="typing-retry" type="button">Retry</button>
                    <button class="btn" id="typing-other" type="button">Try another difficulty</button>
                    <button class="btn ghost" id="typing-close-results" type="button">Close</button>
                </div>
            </section>
        </div>
        <div class="modal restart-prompt" id="typing-restart-prompt" hidden>
            <section class="sheet glass" role="alertdialog" aria-modal="true" aria-labelledby="typing-restart-title">
                <h2 id="typing-restart-title">Restart?</h2>
                <p class="sum">Your current run will be lost.</p>
                <div class="cta">
                    <button class="btn primary" id="typing-restart-yes" type="button">Yes</button>
                    <button class="btn" id="typing-restart-no" type="button">No</button>
                </div>
            </section>
        </div>
    </section>
</div>
