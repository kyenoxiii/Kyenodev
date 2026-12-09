<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#FFFFFF">
    <script>
        (() => {
            const savedTheme = window.localStorage.getItem('kyeno-theme');
            const theme = savedTheme === 'dark' ? 'dark' : 'light';
            document.documentElement.dataset.theme = theme;
            document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#080808' : '#FFFFFF';
        })();
    </script>
    <title>Kyeno Dev</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Anton&family=Bricolage+Grotesque:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
    <script src="https://unpkg.com/lucide@latest"></script>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
<div class="layout">
    <aside class="sidebar" aria-label="Portfolio navigation">
        <div class="side-top">
            <a class="brand" href="#home" data-view="home"><span class="brand-first">KYLE</span><span class="brand-last">GUILLANO.</span></a>
            <button class="theme-button" data-theme-toggle type="button" aria-label="Switch to dark mode" title="Switch to dark mode">
                <i class="theme-button-icon theme-button-icon--moon" data-lucide="moon" aria-hidden="true"></i>
                <i class="theme-button-icon theme-button-icon--sun" data-lucide="sun" aria-hidden="true"></i>
            </button>
            <button id="menu-trigger" class="menu-trigger" type="button" aria-label="Toggle navigation" aria-controls="main-navigation" aria-expanded="false"><span id="menu-icon" aria-hidden="true"><i data-lucide="house"></i></span></button>
        </div>
        <div class="sidebar-center">
            <p class="sidebar-kicker">BASED IN THE PHILIPPINES</p>
            <p class="sidebar-title">Design<br>with<br>purpose.</p>
            <p class="sidebar-copy">Thoughtful digital experiences, lasting craftsmanship, and a clear point of view—made with purpose.</p>
            <nav id="main-navigation" class="nav-list" aria-label="Main navigation">
                @foreach (['home' => ['Home', 'house'], 'about' => ['About', 'user-round'], 'workplace' => ['Workplace', 'monitor'], 'services' => ['Services', 'sparkles'], 'projects' => ['Projects', 'layers-3'], 'certifications' => ['Certifications', 'badge-check'], 'insights' => ['Insights', 'lightbulb']] as $view => [$label, $icon])
                    <a class="nav-link" href="#{{ $view }}" data-view="{{ $view }}" data-icon="{{ $icon }}" @if ($view === 'home') aria-current="page" @endif><i data-lucide="{{ $icon }}"></i><span>{{ $label }}</span></a>
                @endforeach
            </nav>
        </div>
        <div class="side-footer">
            <a class="side-contact" href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=kylejannsenn%40gmail.com" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg><span>kylejannsenn@gmail.com</span></a>
            <a class="side-contact" href="https://www.linkedin.com/in/kyle-guillano/" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6Z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg><span>linkedin.com/in/kyle-guillano</span></a>
        </div>
    </aside>

    <main id="top" class="content" tabindex="-1">
        <div id="home" class="view active" role="region" aria-labelledby="hero-heading">
            <div id="home-tech-bubbles" class="home-tech-bubbles" role="group" aria-label="Technology stack icons"></div>
            @include('components.chibi-companion')
            <section class="hero content-inner">
                <div id="intro-panel" class="video-panel" hidden>
                    <div class="video-panel-head"><h2>Meet Kyle</h2><button id="intro-close" class="video-close" type="button" aria-label="Close introduction"><i data-lucide="x"></i></button></div>
                    <p class="video-note">Introduction video coming soon. Reach out to start a conversation.</p>
                </div>
                <div class="hero-main">
                    <h1 id="hero-heading">Ideas made<br><span class="accent">to matter.</span></h1>
                    <div class="hero-bottom">
                        <p class="hero-description">Where technology meets creativity, ideas become possibilities, and possibilities become something real.</p>
                        <button class="button inquiry-trigger" type="button" data-inquiry-type="Quote Request">Request a quote <i data-lucide="arrow-up-right"></i></button>
                    </div>
                </div>
                <span class="eyebrow"></span>
            </section>
        </div>

        <div id="about" class="view" role="region" aria-labelledby="about-heading" hidden>
            <section class="section content-inner about-section">
                <div class="about-grid">
                    <div class="about-media">
                        <div class="about-art">
                            <img src="{{ asset('Images/me.png') }}" alt="Kyle Guillano at work" loading="lazy">
                            <button class="about-play" type="button" aria-label="Play introduction video" aria-controls="about-video-panel"><i data-lucide="play" aria-hidden="true"></i></button>
                            <div id="about-video-panel" class="about-video-panel" hidden>
                                <div class="about-video-toolbar" aria-label="Video controls">
                                    <button class="about-video-close" type="button" aria-label="Close introduction video"><i data-lucide="x" aria-hidden="true"></i></button>
                                </div>
                                <video playsinline preload="metadata">
                                    <source src="{{ route('intro-video') }}" type="video/mp4">
                                    Your browser does not support video playback.
                                </video>
                                <div class="about-video-controls" aria-label="Video controls">
                                    <input type="range" min="0" max="0" value="0" step="0.1" data-video-seek aria-label="Seek video">
                                    <div class="about-video-control-row">
                                        <button type="button" data-video-action="play" aria-label="Play video"><i data-lucide="play"></i></button>
                                        <span class="about-video-time" data-video-time>0:00 / 0:00</span>
                                        <button type="button" data-video-action="mute" aria-label="Mute video"><i data-lucide="volume-2"></i></button>
                                        <input class="about-video-volume" type="range" min="0" max="1" value="1" step="0.05" data-video-volume aria-label="Video volume">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="about-copy"><span class="eyebrow">01 / Introduction</span><h2 id="about-heading">The person<br>behind the work.</h2><br><p>I’m Kyle, a creative who believes the strongest work starts with listening. I bring curiosity, clarity, and attention to detail to every project—so the final result feels as good as it looks.</p><br><p>Whether you’re shaping a new idea or refining an existing one, I’d love to hear where you want to go.</p></div>
                </div>
                <div class="about-actions">
                    <div class="about-socials" aria-label="Social links">
                        <a href="https://www.facebook.com/KyenoXIII/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><img src="https://cdn.simpleicons.org/facebook/14281e" alt=""></a>
                        <a href="https://www.instagram.com/kyenvii/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img src="https://cdn.simpleicons.org/instagram/14281e" alt=""></a>
                        <a href="https://github.com/kyenoxiii" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><img src="https://cdn.simpleicons.org/github/14281e" alt=""></a>
                        <a class="about-olj" href="https://www.onlinejobs.ph/jobseekers/info/2863010" target="_blank" rel="noopener noreferrer" aria-label="OnlineJobs.ph">OLJ</a>
                    </div>
                    <button class="cv-button" id="cv-preview-button" type="button" aria-haspopup="dialog" aria-controls="cv-modal">CV Preview</button>
                </div>
                <div class="detail-strip" aria-label="My process">
                    <div class="detail"><strong>Listen</strong><span>Understand the people, purpose, and possibilities behind the brief.</span></div>
                    <div class="detail"><strong>Explore</strong><span>Find a direction that feels distinct, useful, and true to your goals.</span></div>
                    <div class="detail"><strong>Refine</strong><span>Give the small details the same care as the big idea.</span></div>
                </div>
            </section>
                <section class="about-experience" aria-labelledby="experience-heading">
                    <div class="about-subsection-head"><span class="eyebrow">03 / Professional Background</span><h3 id="experience-heading">Experience</h3><p>A look at the professional experiences and practical work that have helped shape my skills in technology, data, and problem-solving.</p></div>
                    <div class="experience-timeline">
                        <article class="experience-entry">
                            <div class="experience-date"><time>August – September 2026</time></div>
                            <div class="experience-marker" aria-hidden="true"></div>
                            <div class="experience-details">
                                <h4>Remote VA / Research &amp; Data Assistant</h4>
                                <p class="experience-company">Seller Universe</p>
                                <p class="experience-meta">Remote</p>
                                <ul>
                                    <li>Conducted business and marketing research to support operational needs.</li>
                                    <li>Performed product and competitor research.</li>
                                    <li>Organized and reviewed data for accuracy and quality.</li>
                                    <li>Assisted with e-commerce content research and requirements.</li>
                                </ul>
                            </div>
                        </article>
                        <article class="experience-entry">
                            <div class="experience-date"><time>February – May 2026</time></div>
                            <div class="experience-marker" aria-hidden="true"></div>
                            <div class="experience-details">
                                <h4>IT Intern</h4>
                                <p class="experience-company">KLIA / Krislizz International Academy Inc.</p>
                                <p class="experience-meta">Internship / On-the-Job Training</p>
                                <ul>
                                    <li>Contributed to a QR-based attendance and Daily Time Record system.</li>
                                    <li>Provided technical support and troubleshooting.</li>
                                    <li>Assisted with software and database maintenance.</li>
                                    <li>Helped with LAN cabling and network setup.</li>
                                    <li>Supported data encoding and event-related design tasks.</li>
                                </ul>
                            </div>
                        </article>
                        <article class="experience-entry">
                            <div class="experience-date"><time>December 2020 – May 2022</time></div>
                            <div class="experience-marker" aria-hidden="true"></div>
                            <div class="experience-details">
                                <h4>Data Encoder</h4>
                                <p class="experience-company">JAE Philippines</p>
                                <p class="experience-meta">General Trias, Cavite</p>
                                <ul>
                                    <li>Encoded and maintained inventory and stock records.</li>
                                    <li>Assisted with parts and inventory verification.</li>
                                    <li>Supported warehouse data management.</li>
                                    <li>Helped coordinate production allocation records.</li>
                                </ul>
                            </div>
                        </article>
                    </div>
                </section>

            <section class="section content-inner about-education" aria-labelledby="education-heading">
                    <div class="about-subsection-head"><span class="eyebrow">04 / Academic Background</span><h3 id="education-heading">Education</h3></div>
                    <article class="education-card">
                        <i data-lucide="graduation-cap" aria-hidden="true"></i>
                        <div class="education-details">
                            <span class="education-status">College Graduate</span>
                            <h4>Bachelor of Science in Information Technology</h4>
                            <p>Cavite State University – Trece Martires City Campus</p>
                            <span class="education-achievement">Dean's List – Freshman and Sophomore Years</span>
                        </div>
                    </article>
            </section>
            @include('partials.closing', ['eyebrow' => "Let's collaborate", 'title' => "Let's make", 'accent' => 'it meaningful.', 'copy' => "Have an idea in mind? Tell me what you're building and where you'd like to take it.", 'subject' => 'Project enquiry'])
        </div>

        <div id="workplace" class="view" role="region" aria-labelledby="workplace-heading" hidden>
            <section class="section content-inner workplace-section">
                <header class="workplace-banner">
                    <img src="{{ asset('Images/workplace.jpg') }}" alt="" loading="lazy">
                    <div class="workplace-banner-copy">
                        <span class="eyebrow">The tools behind the work</span>
                        <h2 id="workplace-heading">Workplace</h2>
                        <p>A closer look at my workstation, equipment, and connectivity setup.</p>
                    </div>
                </header>
                <div class="workplace-grid" aria-label="Workplace equipment">
                    @foreach ([
                        ['Main workstation', 'ASUS', 'Laptop · ASUS', 'laptop.png', 'ASUS laptop', ['Processor: AMD Ryzen 5 7530U', 'Memory: 16GB RAM', 'Storage: 512GB SSD', 'Graphics: AMD Radeon integrated graphics', 'Display: 16-inch WUXGA (1920 × 1200)']],
                        ['Display', 'Samsung Essential (27")', 'External monitor · Samsung', 'monitor.png', 'Samsung gaming monitor', ['Resolution: Full HD (1920 × 1080)', 'Refresh rate: 144Hz', 'Panel: IPS', 'Response time: 1ms MPRT', 'Model: LS27HG310EEXXP']],
                        ['Peripherals', 'Attack Shark X11', 'Wireless mouse · Attack Shark', 'mouse.png', 'Attack Shark wireless mouse', ['Sensor: PixArt PAW3311', 'Advertised DPI: Up to 22,000', 'Connectivity: Bluetooth, 2.4GHz wireless, wired', 'Charging dock', 'Lightweight ergonomic design']],
                        ['Peripherals', 'XPANSE AURA68', 'Mechanical keyboard · XPANSE', 'keyboard.png', 'XPANSE AURA68 mechanical keyboard', ['Layout: 68 keys', 'Connectivity: Bluetooth and 2.4GHz wireless', 'RGB lighting', 'Compact keyboard design']],
                        ['Audio', 'RAYHAYES JI-M10', 'USB condenser microphone · RAYHAYES', 'Microphone.png', 'RAYHAYES USB condenser microphone', ['USB connectivity', 'RGB lighting', 'Desktop microphone', 'Voice recording and communication']],
                        ['Audio', 'Baseus Encok CZ11', 'Wired in-ear earphones · Baseus', 'earphone.png', 'Baseus wired in-ear earphones', ['Wired connection', 'In-ear design', 'Lightweight construction', 'Everyday audio and communication']],
                        ['Video', 'ANSEN Network Camera', 'Webcam · ANSEN', 'camera.png', 'ANSEN network camera webcam', ['Advertised resolution: 1080P', 'Integrated microphone', 'USB connectivity', 'Video conferencing']]
                    ] as $device)
                        <article class="workplace-card">
                            <div class="workplace-card-image"><img src="{{ asset('Images/' . $device[3]) }}" alt="{{ $device[4] }}" loading="lazy"></div>
                            <div class="workplace-card-copy">
                                <span class="eyebrow">{{ $device[0] }}</span>
                                <h3>{{ $device[1] }}</h3>
                                <p class="workplace-device-type">{{ $device[2] }}</p>
                                <ul class="workplace-specs">
                                    @foreach ($device[5] as $spec)
                                        <li>{{ $spec }}</li>
                                    @endforeach
                                </ul>
                            </div>
                        </article>
                    @endforeach
                    <article class="workplace-card workplace-connectivity-card">
                        <div class="workplace-gallery" data-workplace-carousel>
                            <img src="{{ asset('Images/connectivity.jpg') }}" alt="Home connectivity setup" data-workplace-slide loading="lazy">
                            <img src="{{ asset('Images/internet.png') }}" alt="internet connection" data-workplace-slide hidden loading="lazy">
                            <img src="{{ asset('Images/Dito.png') }}" alt="DITO 5G backup internet" data-workplace-slide hidden loading="lazy">
                            <button type="button" data-workplace-slide-next aria-label="Show next connectivity image"><i data-lucide="arrow-right" aria-hidden="true"></i></button>
                        </div>
                        <div class="workplace-card-copy">
                            <span class="eyebrow">Connectivity</span>
                            <h3>Internet setup</h3>
                            <p class="workplace-device-type">PLDT Fiber · DITO 5G backup</p>
                            <ul class="workplace-specs">
                                <li>Primary ISP: PLDT</li>
                                <li>Primary connection: Fiber</li>
                                <li>Subscribed speed: 300 Mbps</li>
                                <li>Backup ISP: DITO</li>
                                <li>Backup connection: 5G</li>
                                <li>Backup device: Home WiFi router</li>
                                <li>Setup: Dual internet connections</li>
                            </ul>
                        </div>
                    </article>
                </div>
            </section>
        </div>

        <div id="services" class="view" role="region" aria-labelledby="services-heading" hidden>
            <section class="section content-inner"><div class="section-head"><div><span class="eyebrow">02 / What I can do</span><h2 id="services-heading">How I can help</h2></div><p class="section-note">From the first conversation to the finishing touches, every decision should serve a purpose.</p></div>
                <div class="service-grid">
                    @foreach ([
                        ['code-2', 'Software & Game Development', 'Build functional websites, web applications, and interactive game experiences through development, scripting, and system design.', ['Laravel', 'PHP', 'JavaScript', 'MySQL', 'Roblox Studio', 'Lua'], ['Web Development', 'Game Development']],
                        ['workflow', 'AI & Workflow Automation', 'Explore smarter workflows by connecting tools, automating repetitive tasks, and implementing AI-assisted solutions.', ['Python', 'AI Tools', 'Workflow Automation', 'Integrations']],
                        ['search-check', 'Data Research & Virtual Assistance', 'Gather, organize, verify, and analyze information to support business operations and decision-making.', ['Web Research', 'Data Entry', 'Competitor Research', 'Data Organization', 'Quality Assurance']],
                        ['shopping-bag', 'E-commerce Support', 'Assist with product research, product listings, catalog organization, and marketplace-related tasks.', ['Shopify', 'Product Research', 'Product Listings', 'Amazon Marketplace', 'PPC Exposure']],
                        ['clapperboard', 'Video & Motion Design', 'Create engaging video content, promotional edits, motion graphics, and visual storytelling for digital platforms.', ['Video Editing', 'Motion Graphics', 'Content Production']],
                        ['box', '3D & Creative Production', 'Explore 3D assets, animation, visual concepts, and AI-assisted creative production.', ['Blender', '3D Modeling', 'Animation', 'AI Creative Tools']]
                    ] as $service)
                        <article class="service-card">
                            <i data-lucide="{{ $service[0] }}" aria-hidden="true"></i>
                            <h3>{{ $service[1] }}</h3>
                            @if (isset($service[4]))
                                <div class="service-subcategories" aria-label="Service subcategories">
                                    @foreach ($service[4] as $subcategory)
                                        <span>{{ $subcategory }}</span>
                                    @endforeach
                                </div>
                            @endif
                            <p>{{ $service[2] }}</p>
                            <div class="service-tags" aria-label="Relevant skills and technologies">
                                @foreach ($service[3] as $tag)
                                    <span>{{ $tag }}</span>
                                @endforeach
                            </div>
                        </article>
                    @endforeach
                </div>
            </section>
            @include('partials.closing', ['eyebrow' => 'A good place to start', 'title' => "Let's build", 'accent' => 'something useful.', 'copy' => "From websites and automation to interactive experiences and creative projects, let's turn ideas into practical solutions.", 'subject' => 'Project enquiry', 'buttonLabel' => 'START A PROJECT'])
        </div>

        <div id="projects" class="view" role="region" aria-labelledby="projects-heading" hidden>
            <section class="section content-inner"><div class="section-head projects-head"><div><span class="eyebrow"></span><h2 id="projects-heading">Projects</h2><p class="section-note">A selection of ideas turned into useful, memorable experiences.</p></div>
                <nav class="project-island" aria-label="Project categories">
                    <button class="project-island-title" type="button" data-project-top aria-label="Return to Projects top">Projects</button>
                    @foreach (['web-development' => ['Web Development', 'code-2'], 'ai-automation' => ['AI & Automation', 'bot'], 'data-research' => ['Data & Research', 'database'], 'game-development' => ['Game Development', 'gamepad-2'], 'creative-multimedia' => ['Creative & Multimedia', 'palette']] as $category => [$label, $icon])
                        <a href="#{{ $category }}" data-project-target="{{ $category }}"><i data-lucide="{{ $icon }}" aria-hidden="true"></i><span>{{ in_array($category, ['web-development', 'game-development']) ? str_replace('Development', 'Dev', $label) : $label }}</span></a>
                    @endforeach
                </nav>
                <div class="project-pagination-mobile" role="tablist" aria-label="Project category carousel">
                    @foreach (['web-development', 'ai-automation', 'data-research', 'game-development', 'creative-multimedia'] as $index => $category)
                        <button type="button" class="project-pagination-dot" role="tab" data-project-dot="{{ $category }}" aria-label="Go to project category {{ $index + 1 }}" aria-controls="{{ $category }}" @if ($loop->first) aria-selected="true" @else aria-selected="false" @endif></button>
                    @endforeach
                </div>
            </div>
                @php
                    $projectCategories = [
                        ['web-development', 'Web Development', 'Web experiences designed to be clear, useful, and memorable.', [['8534460', 'A softer way forward', 'Brand identity · Art direction'], ['3184423', 'Built for better days', 'Digital experience · Strategy']]],
                        ['ai-automation', 'AI & Automation', 'Thoughtful systems that reduce friction and give good ideas room to grow.', [['1647962', 'Digital, made human', 'Web experience · Digital design']]],
                        ['data-research', 'Data & Research', 'Research-led thinking that turns signals into practical direction.', [['7302118', 'E-commerce Product Research & Content Preparation', 'Seller Universe · Remote VA / Research & Data Assistant', asset('Images/project imgaes/data & reserach/1.png')]]],
                        ['game-development', 'Game Development', 'Playful worlds and interactions built around curiosity and connection.', [['8534460', 'A world worth exploring', 'Game systems · Interaction design']]],
                        ['creative-multimedia', 'Creative & Multimedia', 'Visual stories, motion, and content with a clear point of view.', [['3184423', 'Made to be remembered', 'Creative direction · Multimedia']]]
                    ];
                @endphp
                <section class="idea-showcase" data-idea-showcase role="region" aria-label="Project showcase" aria-roledescription="project card carousel">
                    <div class="idea-deck-controls">
                        <button class="idea-arrow" type="button" data-idea-direction="backward" aria-label="Accelerate carousel backward to ×3 speed" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="idea-icon-normal" d="M19 12H5m7 7-7-7 7-7"/><path class="idea-icon-fast" d="m19 5-7 7 7 7V5Zm-7 0-7 7 7 7V5Z"/></svg></button>
                        <div class="idea-deck" data-idea-deck tabindex="0" aria-label="Project cards">
                        @foreach ($projectCategories as $category)
                            @foreach ($category[3] as $project)
                                <div class="idea-card {{ $category[0] === 'data-research' ? 'idea-card--research' : '' }}" data-idea-card>
                                    <div class="idea-card-inner">
                                        <button class="idea-card-face idea-card-front" type="button" data-idea-flip aria-expanded="false" aria-label="View {{ $project[1] }} project overview">
                                            <img src="{{ $project[3] ?? 'https://images.pexels.com/photos/' . $project[0] . '/pexels-photo-' . $project[0] . '.jpeg' }}" alt="" loading="lazy">
                                            <div class="idea-card-caption"><span>{{ $category[1] }}</span><h4>{{ $project[1] }}</h4><p>{{ $project[2] }}</p><span class="idea-card-hint" aria-hidden="true">Overview ↗</span></div>
                                        </button>
                                        <div class="idea-card-face idea-card-back" aria-hidden="true" inert>
                                            <button class="idea-card-close" type="button" data-idea-close aria-label="Close project overview">×</button>
                                            <span class="idea-card-category-badge">{{ $category[1] }}</span><h4>{{ $project[1] }}</h4><p>{{ $category[2] }}</p><p class="idea-card-type">{{ $project[2] }}</p>
                                            <a class="idea-card-project-link" href="#project-detail-{{ $category[0] }}-{{ \Illuminate\Support\Str::slug($project[1]) }}" data-idea-project-link="project-detail-{{ $category[0] }}-{{ \Illuminate\Support\Str::slug($project[1]) }}" data-idea-category="{{ $category[0] }}">View Project <span aria-hidden="true">↗</span></a>
                                        </div>
                                    </div>
                                </div>
                            @endforeach
                        @endforeach
                        </div>
                        <button class="idea-arrow" type="button" data-idea-direction="forward" aria-label="Accelerate carousel forward to ×3 speed" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="idea-icon-normal" d="M5 12h14m-7-7 7 7-7 7"/><path class="idea-icon-fast" d="m5 5 7 7-7 7V5Zm7 0 7 7-7 7V5Z"/></svg></button>
                    </div>
                    <span class="idea-sr-only" data-idea-status aria-live="polite">Carousel moving at normal speed</span>
                </section>
                <div class="project-categories">
                    @foreach ($projectCategories as $category)
                        <section id="{{ $category[0] }}" class="project-category" aria-labelledby="{{ $category[0] }}-heading">
                            <div class="project-category-head"><h3 id="{{ $category[0] }}-heading">{{ $category[1] }}</h3><p>{{ $category[2] }}</p></div>
                            <div class="project-grid">
                                @foreach ($category[3] as $project)
                                    @php
                                        $isResearchFeature = $category[0] === 'data-research' && $loop->first;
                                        $projectSlug = \Illuminate\Support\Str::slug($project[1]);
                                        $projectDetailId = 'project-detail-' . $category[0] . '-' . $projectSlug;
                                        $projectImage = $isResearchFeature
                                            ? asset('Images/project imgaes/data & reserach/1.png')
                                            : 'https://images.pexels.com/photos/' . $project[0] . '/pexels-photo-' . $project[0] . '.jpeg';
                                        $projectGallery = $isResearchFeature
                                            ? implode('|', [
                                                asset('Images/project imgaes/data & reserach/1.png'),
                                                asset('Images/project imgaes/data & reserach/2.png'),
                                                asset('Images/project imgaes/data & reserach/3.png'),
                                            ])
                                            : $projectImage;
                                        $projectSummary = $isResearchFeature
                                            ? 'E-commerce research, data preparation, and AI-assisted visual content for Shopify landing pages.'
                                            : $category[2];
                                        $projectOverview = $isResearchFeature
                                            ? "This project involved supporting the development of e-commerce product landing pages for Shopify. My responsibilities included gathering product information, conducting competitor research, organizing product data into structured CSV files, and generating AI-assisted product imagery.\n\nThe objective was to prepare the necessary product information and visual assets for presentation within an e-commerce storefront."
                                            : $project[2];
                                    @endphp
                                    <article id="{{ $projectDetailId }}" class="project-card" tabindex="-1">
                                        <img class="project-image" src="{{ $projectImage }}" alt="{{ $isResearchFeature ? 'E-commerce Product Research & Content Preparation' : $project[1] }}" loading="lazy">
                                        <div class="project-info">
                                            <div class="project-info-copy">
                                                <h3>{{ $isResearchFeature ? 'E-commerce Product Research & Content Preparation' : $project[1] }}</h3>
                                                <p>{{ $isResearchFeature ? 'Seller Universe · Remote VA / Research & Data Assistant' : $project[2] }}</p>
                                                @if ($isResearchFeature)
                                                    <ul class="project-service-list" aria-label="Project services">
                                                        @foreach (['Product Research', 'Competitor Analysis', 'CSV Preparation', 'AI Image Generation', 'Data Organization', 'Quality Assurance', 'Shopify'] as $service)
                                                            <li>{{ $service }}</li>
                                                        @endforeach
                                                    </ul>
                                                @endif
                                            </div>
                                            <div class="project-info-actions">
                                                <span class="project-number">{{ $loop->iteration < 10 ? '0' . $loop->iteration : $loop->iteration }}</span>
                                                <button class="project-overview-trigger" type="button" data-project-overview
                                                    data-project-category="{{ $category[1] }}"
                                                    data-project-badge="{{ $isResearchFeature ? 'Professional Experience' : $category[1] }}"
                                                    data-project-title="{{ $isResearchFeature ? 'E-commerce Product Research & Content Preparation' : $project[1] }}"
                                                    data-project-meta="{{ $project[2] }}"
                                                    data-project-organization="{{ $isResearchFeature ? 'Seller Universe' : '' }}"
                                                    data-project-role="{{ $isResearchFeature ? 'Remote VA / Research & Data Assistant' : '' }}"
                                                    data-project-summary="{{ $projectSummary }}"
                                                    data-project-overview-copy="{{ $projectOverview }}"
                                                    data-project-image="{{ $projectImage }}"
                                                    data-project-gallery="{{ $projectGallery }}"
                                                    data-project-services="{{ $isResearchFeature ? 'Product Research|Competitor Analysis|CSV Preparation|AI Image Generation|Data Organization|Quality Assurance|Shopify' : '' }}"
                                                    data-project-skills="{{ $isResearchFeature ? 'Excel|AI Tools|Shopify' : '' }}"
                                                    data-project-skills-heading="{{ $isResearchFeature ? 'Tools' : '' }}"
                                                    data-project-deliverables="{{ $isResearchFeature ? 'Product Data CSV|Generated Images' : '' }}">
                                                    Project Overview
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                @endforeach
                            </div>
                        </section>
                    @endforeach
                </div>
            </section>
            <div class="project-overview-modal" data-project-overview-modal hidden>
                <div class="project-overview-scrim" data-project-overview-close></div>
                <section class="project-overview-dialog" role="dialog" aria-modal="true" aria-labelledby="project-overview-title" tabindex="-1">
                    <header class="project-overview-header">
                        <span class="project-overview-category"><span aria-hidden="true">▣</span> <span data-project-overview-category></span></span>
                        <button class="project-overview-close" type="button" data-project-overview-close aria-label="Close project overview">×</button>
                    </header>
                    <div class="project-overview-layout">
                        <div class="project-overview-copy">
                            <h2 id="project-overview-title" data-project-overview-title></h2>
                            <p class="project-overview-meta" data-project-overview-meta></p>
                            <p class="project-overview-summary" data-project-overview-summary></p>
                            <section class="project-overview-block" data-project-services-block hidden>
                                <h3>Services Provided</h3>
                                <div class="project-overview-tags" data-project-services></div>
                            </section>
                            <section class="project-overview-block">
                                <h3>Project Overview</h3>
                                <p data-project-overview-description></p>
                            </section>
                            <section class="project-overview-block" data-project-skills-block hidden>
                                <h3 data-project-skills-heading>Skills &amp; Tools</h3>
                                <div class="project-overview-tags" data-project-skills></div>
                            </section>
                        </div>
                        <div class="project-overview-gallery">
                            <button class="project-overview-image-open" type="button" data-project-image-open aria-label="Open large project image preview">
                                <img data-project-overview-image alt="" loading="lazy">
                            </button>
                            <div class="project-overview-thumbnails" data-project-overview-thumbnails></div>
                            <section class="project-overview-deliverables" data-project-deliverables-block hidden>
                                <h3><span aria-hidden="true">◇</span> Project Deliverables</h3>
                                <div class="project-overview-deliverable-grid" data-project-deliverables></div>
                            </section>
                        </div>
                    </div>
                </section>
            </div>
            <div class="project-image-preview" data-project-image-preview hidden>
                <button class="project-image-preview-scrim" type="button" tabindex="-1" data-image-preview-close aria-label="Close image preview"></button>
                <section class="project-image-preview-dialog" role="dialog" aria-modal="true" aria-label="Project image preview">
                    <button class="project-image-preview-close" type="button" data-image-preview-close aria-label="Close image preview">×</button>
                    <button class="project-image-preview-arrow is-previous" type="button" data-image-preview-direction="previous" aria-label="Previous image">‹</button>
                    <img data-project-image-preview-image alt="">
                    <button class="project-image-preview-arrow is-next" type="button" data-image-preview-direction="next" aria-label="Next image">›</button>
                </section>
            </div>
            @include('partials.closing', ['eyebrow' => 'Your idea could be next', 'title' => "Let's create", 'accent' => 'with intention.', 'copy' => "Looking for a creative partner? I’d love to hear about your project.", 'subject' => 'Project quote request'])
        </div>

        <div id="certifications" class="view" role="region" aria-labelledby="certifications-heading" hidden>
            <section class="section content-inner">
                <div class="section-head">
                    <div><span class="eyebrow">04 / Credentials</span><h2 id="certifications-heading">Certifications</h2></div>
                    <p class="section-note">Professional learning milestones that reflect my commitment to developing practical skills in web development.</p>
                </div>
                <div class="credential-grid">
                    <article class="credential-card">
                        <div class="credential-header">
                            <h3>Responsive Web Design</h3>
                            <i data-lucide="award" aria-hidden="true"></i>
                        </div>
                        <span class="credential-issuer">freeCodeCamp</span>
                        <p>Developed a foundation in building responsive and accessible web pages using HTML and CSS. Explored modern layout techniques, including Flexbox and CSS Grid, to create adaptable user interfaces.</p>
                        <a class="credential-link" href="https://www.freecodecamp.org/certification/kyenoxiii/responsive-web-design-v9" target="_blank" rel="noopener noreferrer">View Certificate <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
                    </article>
                    <article class="credential-card">
                        <div class="credential-header">
                            <h3>JavaScript</h3>
                            <i data-lucide="award" aria-hidden="true"></i>
                        </div>
                        <span class="credential-issuer">freeCodeCamp</span>
                        <p>Studied JavaScript fundamentals and core programming concepts, including variables, functions, loops, and objects. Explored DOM manipulation, event handling, and asynchronous programming to build interactive web experiences.</p>
                        <a class="credential-link" href="https://www.freecodecamp.org/certification/kyenoxiii/javascript-v9" target="_blank" rel="noopener noreferrer">View Certificate <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
                    </article>
                </div>
            </section>
            @include('partials.closing', ['eyebrow' => 'Have a requirement?', 'title' => "Let's talk", 'accent' => 'specifics.', 'copy' => 'Tell me what your project calls for, and I’ll share the details that matter.', 'subject' => 'Qualifications enquiry'])
        </div>

        <div id="insights" class="view" role="region" aria-labelledby="insights-heading" hidden>
            <section class="section content-inner"><div class="section-head"><div><span class="eyebrow">05 / Notes on the process</span><h2 id="insights-heading">How I think</h2></div><p class="section-note">A few principles that guide how I approach technology, problem-solving, and the things I build.</p></div>
                <div class="insight-grid">@foreach ([['lightbulb', 'Understand before building', 'Every good solution starts with understanding the problem. I believe in identifying what people actually need before deciding how technology should solve it.'], ['workflow', 'Keep things practical', 'Technology should make things easier, not more complicated. I focus on building useful solutions that serve a clear purpose and solve real problems.'], ['refresh-cw', 'Learn, experiment, improve', 'Technology never stands still. I enjoy exploring new tools, testing different approaches, learning from mistakes, and continuously improving what I create.']] as $insight)<article class="insight-card"><div class="insight-card-header"><span class="eyebrow insight-number">0{{ $loop->iteration }}</span><i data-lucide="{{ $insight[0] }}"></i></div><h3>{{ $insight[1] }}</h3><p>{{ $insight[2] }}</p></article>@endforeach</div>
            </section>
            @include('partials.closing', ['eyebrow' => 'From thought to action', 'title' => "Let's make", 'accent' => 'it matter.', 'copy' => 'Have a question or a project idea? I’m always open to a good conversation.', 'subject' => 'Creative conversation'])
        </div>
    </main>
</div>
@include('components.typing-test-modal')
    <div id="cv-modal" class="cv-modal" role="dialog" aria-modal="true" aria-labelledby="cv-modal-heading" aria-describedby="cv-modal-description" hidden>
        <div class="cv-modal-backdrop" data-cv-close></div>
        <section class="cv-modal-dialog">
            <button class="cv-modal-close" type="button" data-cv-close aria-label="Close CV preview"><i data-lucide="x" aria-hidden="true"></i></button>
            <div class="cv-modal-preview">
                <img src="{{ asset('Images/kyenocv.png') }}" alt="Preview of Kyle Guillano's CV" loading="eager">
            </div>
            <a class="cv-modal-download" href="{{ asset('Images/kyenocv.docx') }}" download="Kyle_Guillano_CV.docx"><i data-lucide="download" aria-hidden="true"></i> Download CV (.docx)</a>
        </section>
    </div>
<div id="inquiry-modal" class="inquiry-modal" hidden>
    <div class="inquiry-backdrop" data-inquiry-close></div>
    <section class="inquiry-dialog" role="dialog" aria-modal="true" aria-labelledby="inquiry-heading">
        <button class="inquiry-close" type="button" data-inquiry-close aria-label="Close project inquiry form"><i data-lucide="x"></i></button>
        <div class="inquiry-form-panel">
            <span class="eyebrow">Start a conversation</span>
            <h2 id="inquiry-heading">Project inquiry</h2>
            <p class="inquiry-intro">Tell me a little about what you are building, and I’ll get back to you soon.</p>
            <form id="inquiry-form" action="{{ route('inquiries.store') }}" method="POST">
                @csrf
                <input type="hidden" name="submission_token" value="{{ \Illuminate\Support\Str::uuid() }}">
                <input type="text" name="_honey" class="inquiry-honey" tabindex="-1" autocomplete="off" aria-hidden="true">
                <div class="inquiry-fields">
                    <label>Full Name <input type="text" name="full_name" autocomplete="name" required></label>
                    <label>Email Address <input type="email" name="email" autocomplete="email" required></label>
                    <label>Contact Number <input type="tel" name="contact_number" autocomplete="tel" placeholder="Optional"></label>
                    <label>Company <input type="text" name="company" autocomplete="organization" placeholder="Optional"></label>
                    <label>Inquiry Type
                        <select name="inquiry_type" required>
                            <option value="Quote Request">Quote Request</option>
                            <option value="New Project">New Project</option>
                            <option value="General Inquiry">General Inquiry</option>
                        </select>
                    </label>
                    <label class="inquiry-wide">Project Title <input type="text" name="project_title" placeholder="Optional"></label>
                    <label>Service Category
                        <select name="service_category" required>
                            <option value="">Select a category</option>
                            <option value="Software &amp; Development">Software &amp; Development</option>
                            <option value="AI &amp; Automation">AI &amp; Automation</option>
                            <option value="Data &amp; Research">Data &amp; Research</option>
                            <option value="E-commerce">E-commerce</option>
                            <option value="Video &amp; Motion Design">Video &amp; Motion Design</option>
                            <option value="3D &amp; Creative Production">3D &amp; Creative Production</option>
                            <option value="Others">Others</option>
                        </select>
                    </label>
                    <label id="specific-service-label">Specific Service
                        <select name="specific_service" required disabled>
                            <option value="">Select a category first</option>
                        </select>
                    </label>
                    <label>Project Budget <input type="text" name="budget" placeholder="Optional"></label>
                    <label id="custom-service-label" class="inquiry-wide inquiry-custom-service" hidden>Describe Your Service
                        <input type="text" name="custom_service" placeholder="Tell me what service you are looking for..." disabled>
                    </label>
                    <label class="inquiry-wide">Project Timeline <input type="text" name="timeline" placeholder="Optional"></label>
                    <label class="inquiry-wide">Project Description <textarea name="description" rows="5" required></textarea></label>
                    <label class="inquiry-wide">Project Requirements <textarea name="requirements" rows="4" placeholder="Optional"></textarea></label>
                </div>
                <p class="inquiry-error" role="alert" hidden></p>
                <button class="button inquiry-next" type="submit">Review inquiry <i data-lucide="arrow-up-right"></i></button>
            </form>
        </div>
        <div class="inquiry-review-panel" hidden>
            <span class="eyebrow">Almost there</span>
            <h2>Review inquiry</h2>
            <dl class="inquiry-review"></dl>
            <p class="inquiry-error" role="alert" hidden></p>
            <div class="inquiry-review-actions">
                <button class="inquiry-secondary" type="button" data-inquiry-edit>Edit details</button>
                <button class="button inquiry-confirm" type="button" data-inquiry-confirm>Confirm &amp; Send <i data-lucide="arrow-up-right"></i></button>
            </div>
        </div>
        <div class="inquiry-status-panel" hidden>
            <span class="eyebrow">Thank you</span>
            <h2>Inquiry received.</h2>
            <p class="inquiry-status-message"></p>
            <button class="button" type="button" data-inquiry-close>Close <i data-lucide="x"></i></button>
        </div>
    </section>
</div>
</body>
</html>
