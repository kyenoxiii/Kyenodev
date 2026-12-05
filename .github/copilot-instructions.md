# Copilot project instructions

## Project overview

Kyeno Dev is a Laravel portfolio site. The homepage is a Blade view with navigation between Home, About, Workplace, Services, Projects, Certifications, and Insights sections. It also has an interactive technology-bubble field, an animated chibi companion, and a project inquiry flow.

## Framework and technology stack

- PHP `^8.2` and Laravel `^12.0` (`composer.json`).
- Blade templates for the homepage, chibi component, email views, and inquiry PDF.
- JavaScript ES modules and CSS bundled by Vite `^7.0.7` with `laravel-vite-plugin` and Tailwind CSS `^4.0.0`.
- PHPUnit `^11.5.50`; the test environment is configured to use in-memory SQLite.
- `barryvdh/laravel-dompdf` is used for PDF rendering.

## Project structure

- `app/Http/Controllers`, `app/Http/Requests`, `app/Models`, `app/Jobs`, and `app/Mail`: application and project-inquiry code.
- `routes/web.php`: homepage, intro-video, and inquiry routes.
- `resources/views/welcome.blade.php`: homepage and portfolio sections; includes the chibi component in the Home view.
- `resources/views/components/chibi-companion.blade.php`: chibi markup.
- `resources/js/app.js` and `resources/css/app.css`: main frontend entry points.
- `resources/js/components/chibi-companion.js` and `resources/css/components/chibi-companion.css`: chibi controller and component styles.
- `resources/views/emails` and `resources/views/pdf`: inquiry email and PDF templates.
- `public/Images/chibi`: local chibi animation artwork.
- `database/migrations`, `database/factories`, and `database/seeders`: database setup.
- `tests/Unit` and `tests/Feature`: PHPUnit tests.

## Chibi animation architecture

The Blade partial provides one initially hidden `.kyeno-chibi` element with `data-kyeno-chibi`, a local asset base, a sprite image, shadow, and live dialogue region. The homepage places it inside `#home-tech-bubbles`.

`resources/js/app.js` creates the existing technology cluster and individual technology bubbles, then dispatches `kyeno:tech-stack-ready`. The chibi controller waits for that event, finds the existing cluster, and follows it with `requestAnimationFrame` while in the initial bubble-idle phase. When the cluster is popped, it detaches the existing chibi from the bubble field and continues positioning it within the Home view. Do not create a second bubble system or chibi instance.

The chibi controller imports its own CSS. It centralizes the frame-path map, ordered frame lists, animation phase, timers, and abortable animation controller in `resources/js/components/chibi-companion.js`. Frames are preloaded; image load errors and dimensions other than the controller's expected 1080×1080 canvas are logged. Animation waits use a helper that shortens most frame timings when `prefers-reduced-motion` is enabled. The default tickle reaction's 3000 ms wait and active-big-bubble dialogue timing are explicit.

The controller integrates with the existing bubble code through document events:

- `kyeno:tech-stack-pop` is dispatched by `releaseHomeTechStack()` with the cluster button in `detail.cluster`. The chibi checks that this is its current cluster before starting the fall sequence.
- `kyeno:tech-bubble-pop` is dispatched by `popHomeTechBubble()` after an individual technology bubble is popped. The chibi uses it only to request the existing Shock response when eligible.
- `kyeno:tech-stack-ready` signals that the existing bubble markup has been created and the chibi can attach.

## Animation state rules

The controller sets the current phase in `data-state` and uses these phases:

- `INITIAL_BUBBLE_IDLE`
- `FALLING`
- `RECOVERY`
- `ANGRY`
- `FRIENDLY`
- `WALKING`
- `FINAL_SITTING`
- `POST_FALL_SLEEPING_INTRO`
- `POST_FALL_SLEEPING_IDLE`
- `SHOCK`
- `TICKLE_START`
- `TICKLE_LOOP`
- `TICKLE_END`
- `TICKLE_REACTION`

The phase and Shock eligibility flags, not the sprite frame alone, gate transitions. The active animation controller is aborted when an animation is interrupted so its waits do not continue into another sequence.

Tickle is allowed during any initial Sleeping frame, from `sittingOpen` onward during Final Sitting, and during post-fall Sleeping intro/idle. It is not allowed during Falling, Recovery, Angry, Friendly, Walking, or regular Shock. Hit testing uses the current PNG's visible alpha bounds and a central elliptical hit area; transparent padding is excluded. Hover tickling requires pointer movement in both axes; pointer press supports click and touch. Tickle plays frame 1 once, alternates frames 2–3 only while movement is recent, and plays frame 4 on exit/release. Afterward, when the big bubble still exists and has not been popped, it shows the tickle dialogue during `shock_02.png` for at least 1000 ms total before resuming the initial Sleeping intro with the bubble warning dialogue for at least 4000 ms, then continues the Sleeping 4–5 loop. Otherwise, it displays static `shock_02.png` and the default tickle dialogue for 3000 ms. Shock requests are ignored while tickle is active.

After tickle, initial Sleeping restarts its intro; eligible Final Sitting resumes from its current open-or-later sitting frame before entering post-fall Sleeping; post-fall Sleeping restarts its intro. Do not assume tickle resumes the exact previously displayed Sleeping frame.

## Existing animation behavior

- Initial idle plays `sleeping_01.png` through `sleeping_05.png`, then loops only `sleeping_04.png` and `sleeping_05.png`.
- Popping the existing technology cluster interrupts initial idle and runs Falling → Recovery → Angry → Friendly → Walking → Final Sitting. Falling uses all six frames. Recovery displays the landing pose, then the getting-up, standing, dusting-off, fixing-hair, and ready frames. Walking cycles its four frames while moving toward the Home view's bottom-left. Final Sitting plays its four frames.
- Final Sitting transitions into post-fall Sleeping, which plays all five Sleeping frames and then loops frames 4–5.
- Individual technology-bubble pops can trigger the two-frame regular Shock only in eligible `POST_FALL_SLEEPING_IDLE`. After Shock, the full Sleeping intro plays before Shock is eligible again. Pops during other phases are ignored.
- The initial and post-fall Sleeping loops, bubble behavior, and Shock gating are implemented in the existing controller and bubble code; preserve their order and eligibility rules.

## Asset naming conventions

Artwork is stored under `public/Images/chibi/<animation>/` and referenced by the frame map in `chibi-companion.js`. Keep filenames, directory names, and map entries in sync. Existing groups are:

- `sleeping/sleeping_01.png` … `sleeping_05.png`
- `falling/falling_01.png` … `falling_06.png`
- `recovery/recovery_01_landing.png` through `recovery_06_ready_to_react.png`
- `angry/angry_01_closed_mouth.png` through `angry_03_arms_crossed.png`
- `friendly/friendly_01_softening_smile.png` through `friendly_04_wave_return.png`
- `walking/walking_01_left_step.png` through `walking_04_right_passing.png`
- `final_sitting/final_sitting_00_lowering.png` through `final_sitting_03_lazy.png`
- `shock/shock_01.png`, `shock/shock_02.png`
- `tickle/tickle_01.png` through `tickle_04.png`
- `idle_bubble/idle_bubble_01_open.png`, `idle_bubble_02_closed.png`

The `idle_bubble` artwork exists in the asset tree but is not currently listed in the chibi controller's frame map.

Preserve the PNG transparency and original proportions. The controller expects standardized 1080×1080 source canvases and uses proportional `object-fit: contain` rendering.

## Development and testing

- `composer run dev` starts the Laravel server, queue listener, Laravel log tail, and Vite dev server through `concurrently`.
- `npm run dev` starts Vite only.
- `npm run build` runs the production Vite build.
- `composer test` clears Laravel config and runs `php artisan test`; `php artisan test` is also the underlying test command.

For frontend changes, run `npm run build`. For Laravel behavior changes, run the focused PHPUnit test where available, or `composer test` for the full suite. The PHPUnit configuration uses in-memory SQLite, array mail, and a synchronous queue.

## Important modification restrictions

- Keep changes scoped to the feature being changed. The portfolio homepage and its existing bubble animation have unrelated behavior that should not be rewritten as part of chibi work.
- Reuse the existing technology bubbles and their custom events. Do not duplicate bubbles, the chibi, pop handlers, or animation listeners.
- Preserve the explicit chibi phase sequence, frame order, Shock eligibility gates, and abortable timer behavior unless the requested change specifically requires otherwise.
- Keep chibi styling under the `kyeno-chibi-` naming prefix and component files; avoid unrelated global CSS changes.
- Do not stretch, crop, recolor, or otherwise edit the supplied chibi artwork. Use the existing local assets and proportional rendering.
- Respect `prefers-reduced-motion` and preserve responsive positioning when changing chibi animations or layout.
- Do not add a dependency for functionality that can use the existing Laravel, Vite, JavaScript, and CSS setup.
