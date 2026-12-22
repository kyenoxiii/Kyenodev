import '../css/app.css';
import './components/chibi-companion.js';
import './components/typing-test.js';
import './components/project-idea-deck.js';
import './components/project-overview.js';

const inquiryApiBase = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const inquiryApiEndpoint = inquiryApiBase
    ? `${inquiryApiBase}${inquiryApiBase.endsWith('/api') ? '' : '/api'}/inquiries`
    : '';

const views = [...document.querySelectorAll('.view')];
const links = [...document.querySelectorAll('[data-view]')];
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const themeRoot = document.documentElement;

function updateThemeToggleLabel() {
    const nextTheme = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
    const label = `Switch to ${nextTheme} mode`;
    themeToggle?.setAttribute('aria-label', label);
    themeToggle?.setAttribute('title', label);
}

if (themeToggle) {
    updateThemeToggleLabel();
    themeToggle.addEventListener('click', () => {
        const nextTheme = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
        themeRoot.dataset.theme = nextTheme;
        themeColorMeta?.setAttribute('content', nextTheme === 'dark' ? '#080808' : '#FFFFFF');
        updateThemeToggleLabel();
        window.localStorage.setItem('kyeno-theme', nextTheme);
    });
}

const content = document.getElementById('top');
const layout = document.querySelector('.layout');
const menuTrigger = document.getElementById('menu-trigger');
const navigation = document.getElementById('main-navigation');
const projectsView = document.getElementById('projects');
const workplaceView = document.getElementById('workplace');
const workplaceCarousel = workplaceView?.querySelector('[data-workplace-carousel]');
const workplaceSlides = workplaceCarousel ? [...workplaceCarousel.querySelectorAll('[data-workplace-slide]')] : [];
const workplaceSlideNext = workplaceCarousel?.querySelector('[data-workplace-slide-next]');
const homeTechBubbleField = document.getElementById('home-tech-bubbles');
const homeTechStack = [
    ['PHP', 'php', '777BB4'],
    ['Python', 'python', '3776AB'],
    ['Java', 'openjdk', 'ED8B00'],
    ['JavaScript', 'javascript', 'F7DF1E'],
    ['HTML5', 'html5', 'E34F26'],
    ['CSS3', 'css3', '1572B6', 'https://api.iconify.design/simple-icons/css3.svg?color=%231572B6'],
    ['Laravel', 'laravel', 'FF2D20'],
    ['Node.js', 'nodedotjs', '5FA04E'],
    ['CodeIgniter', 'codeigniter', 'EF4223'],
    ['Bootstrap', 'bootstrap', '7952B3'],
    ['Tailwind CSS', 'tailwindcss', '06B6D4'],
    ['React', 'react', '61DAFB'],
    ['Angular', 'angular', 'DD0031'],
    ['MySQL', 'mysql', '4479A1'],
    ['PostgreSQL', 'postgresql', '4169E1'],
    ['phpMyAdmin', 'phpmyadmin', '6C78AF'],
    ['Microsoft Excel', 'microsoftexcel', '217346', 'https://api.iconify.design/simple-icons/microsoftexcel.svg?color=%23217346'],
    ['Visual Studio Code', 'visualstudiocode', '007ACC', 'https://api.iconify.design/simple-icons/visualstudiocode.svg?color=%23007ACC'],
    ['Git', 'git', 'F05032'],
    ['GitHub', 'github', '000000'],
    ['Docker', 'docker', '2496ED'],
    ['GitHub Actions', 'githubactions', '2088FF'],
    ['Vercel', 'vercel', '000000'],
    ['Render', 'render', '46E3B7'],
    ['ChatGPT', 'openai', '000000', 'https://api.iconify.design/simple-icons/openai.svg?color=%23000000'],
    ['Claude', 'claude', 'D97757'],
    ['Antigravity', '', '4285F4', 'https://antigravity.google/assets/image/brand/antigravity-icon__full-color.svg'],
    ['Qoder', '', '2DD4A0', 'https://qoder.com/favIcon.svg'],
    ['Canva', 'canva', '00C4CC', 'https://api.iconify.design/simple-icons/canva.svg?color=%2300C4CC'],
    ['CapCut', 'capcut', '000000', 'https://api.iconify.design/hugeicons/capcut.svg?color=%23000000'],
    ['Adobe Creative Cloud', 'adobecreativecloud', 'DA1F26', 'https://api.iconify.design/simple-icons/adobecreativecloud.svg?color=%23DA1F26'],
    ['DaVinci Resolve', 'davinciresolve', '000000'],
    ['Blender', 'blender', 'E87D0D'],
    ['Shopify', 'shopify', '7AB55C'],
];
const homeTechBubbles = [];
const homeTechPrefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const projectsHead = projectsView?.querySelector('.projects-head');
const projectIsland = projectsView?.querySelector('.project-island');
const projectCategories = projectsView ? [...projectsView.querySelectorAll('.project-category')] : [];
const projectTop = projectsView?.querySelector('[data-project-top]');
const projectDots = projectsView ? [...projectsView.querySelectorAll('[data-project-dot]')] : [];
const projectPagination = projectsView?.querySelector('.project-pagination-mobile');
let projectSwipeStart = null;
const aboutPlay = document.querySelector('.about-play');
const aboutVideoPanel = document.getElementById('about-video-panel');
const aboutVideo = aboutVideoPanel?.querySelector('video');
const aboutVideoClose = aboutVideoPanel?.querySelector('.about-video-close');
const aboutVideoSeek = aboutVideoPanel?.querySelector('[data-video-seek]');
const aboutVideoVolume = aboutVideoPanel?.querySelector('[data-video-volume]');
const aboutVideoTimes = aboutVideoPanel ? [...aboutVideoPanel.querySelectorAll('[data-video-time]')] : [];
let seekingVideo = false;
let pendingVideoSeek = null;
const aboutArt = aboutVideoPanel?.closest('.about-art');
const projectIslandPlaceholder = projectIsland ? document.createComment('project-island-placeholder') : null;
projectIsland?.parentNode?.insertBefore(projectIslandPlaceholder, projectIsland);
const projectPaginationPlaceholder = projectPagination ? document.createComment('project-pagination-placeholder') : null;
projectPagination?.parentNode?.insertBefore(projectPaginationPlaceholder, projectPagination);
const viewStorageKey = 'kyenoport:last-view';
const scrollStorageKey = 'kyenoport:last-scroll';
const homeTechClusterTooltipMessages = [
    'Psst... pop it! 👀 ',
    'Go on, pop it! 😏',
    'I dare you. Pop it! 😈 ',
    'What are you waiting for? 👀 ',
    "Don't just stare. Pop it! 😝",
    'Pop me! Pretty please? 🥺',
];
const homeTechClusterTooltipOwner = 'home-tech-cluster';
let transitionTimer;
let scrollVisualFrame = 0;
let scrollStorageTimer = 0;
let workplaceCarouselTimer = null;
let workplaceSlideIndex = 0;
let homeTechAnimationFrame = null;
let homeTechElapsed = 0;
let homeTechPacked = true;
let homeTechBurstStartedAt = 0;
let homeTechClusterButton = null;
let homeTechBubbleTooltip = null;
let homeTechBubbleTooltipName = null;
let homeTechClusterTooltipIndex = 0;
let homeTechClusterTooltipInterval = null;
let homeTechClusterTooltipTransitionTimer = null;
let homeTechClusterTooltipPointer = null;

function syncMobileProjectPagination() {
    if (!projectPagination) {
        return;
    }
    const shouldFloat = window.innerWidth <= 650 && projectsView?.classList.contains('active');
    if (shouldFloat && projectPagination.parentNode !== document.body) {
        document.body.appendChild(projectPagination);
    } else if (!shouldFloat && projectPagination.parentNode === document.body && projectPaginationPlaceholder) {
        projectPaginationPlaceholder.parentNode?.insertBefore(projectPagination, projectPaginationPlaceholder.nextSibling);
    }
    projectPagination.classList.toggle('is-visible', shouldFloat);
}

function advanceWorkplaceSlide() {
    if (workplaceSlides.length < 2) {
        return;
    }
    workplaceSlideIndex = (workplaceSlideIndex + 1) % workplaceSlides.length;
    workplaceSlides.forEach((slide, index) => {
        slide.hidden = index !== workplaceSlideIndex;
    });
}

function syncWorkplaceCarousel(view) {
    window.clearInterval(workplaceCarouselTimer);
    workplaceCarouselTimer = view.id === 'workplace' && workplaceSlides.length > 1
        ? window.setInterval(advanceWorkplaceSlide, 3000)
        : null;
}

function getHomeTechBubbleSize() {
    const minDimension = Math.min(homeTechBubbleField.clientWidth, homeTechBubbleField.clientHeight);
    const baseSize = window.innerWidth <= 650 ? 42 : Math.min(70, Math.max(52, minDimension * 0.075));
    return baseSize;
}

function getHomeTechClusterLayout() {
    const width = homeTechBubbleField.clientWidth;
    const height = homeTechBubbleField.clientHeight;

    return {
        x: width * 0.68,
        y: height,
        radius: width * (window.innerWidth <= 650 ? 0.5 : 0.4),
    };
}

function placeHomeTechBubble(bubble, placed) {
    const width = homeTechBubbleField.clientWidth;
    const height = homeTechBubbleField.clientHeight;
    const maxX = Math.max(0, width - bubble.size);
    const maxY = Math.max(0, height - bubble.size - 8);

    for (let attempt = 0; attempt < 50; attempt += 1) {
        bubble.x = Math.random() * maxX;
        bubble.y = Math.random() * maxY;
        const overlaps = placed.some((other) => Math.hypot(other.x - bubble.x, other.y - bubble.y) < (other.size + bubble.size) * 0.58);
        if (!overlaps) {
            break;
        }
    }

    bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y}px, 0)`;
}

function placeHomeTechBubbles() {
    if (!homeTechBubbleField) {
        return;
    }

    homeTechBubbles.forEach((bubble) => {
        bubble.size = getHomeTechBubbleSize() * bubble.scale;
        bubble.element.style.width = `${bubble.size}px`;
        bubble.element.style.height = `${bubble.size}px`;
    });

    if (homeTechPacked) {
        const cluster = getHomeTechClusterLayout();
        const diameter = cluster.radius * 2;
        homeTechClusterButton.style.width = `${diameter}px`;
        homeTechClusterButton.style.height = `${diameter}px`;
        homeTechClusterButton.style.left = `${cluster.x - cluster.radius}px`;
        homeTechClusterButton.style.top = `${cluster.y - cluster.radius}px`;

        homeTechBubbles.forEach((bubble, index) => {
            const packedSize = bubble.size * 0.55;
            const inset = packedSize / 2 + 12;
            const maxDistance = cluster.radius - inset;
            const angleOffset = Math.asin(Math.min(0.99, inset / maxDistance));
            const angleRange = Math.PI - 2 * angleOffset;
            const angle = Math.PI + angleOffset + ((index * 2.39996) % angleRange);
            const minDistance = inset / Math.abs(Math.sin(angle));
            const spread = Math.sqrt((index + 0.5) / homeTechBubbles.length);
            const distance = minDistance + (maxDistance - minDistance) * spread;
            bubble.x = cluster.x + Math.cos(angle) * distance - bubble.size / 2;
            bubble.y = cluster.y + Math.sin(angle) * distance - bubble.size / 2;
            bubble.element.classList.add('is-packed');
            bubble.element.disabled = true;
            bubble.element.setAttribute('aria-hidden', 'true');
            bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y}px, 0) scale(.55)`;
        });
        return;
    }

    const placed = [];

    homeTechBubbles.forEach((bubble) => {
        bubble.element.classList.remove('is-packed');
        bubble.element.removeAttribute('aria-hidden');
        bubble.element.disabled = bubble.dead;
        placeHomeTechBubble(bubble, placed);
        placed.push(bubble);
    });
}

function positionHomeTechBubbleTooltip(x, y) {
    if (!homeTechBubbleTooltip) {
        return;
    }

    const tooltipRect = homeTechBubbleTooltip.getBoundingClientRect();
    const left = Math.max(8, Math.min(x + 12, window.innerWidth - tooltipRect.width - 8));
    const aboveTop = y - tooltipRect.height - 12;
    const top = aboveTop >= 8 ? aboveTop : Math.min(y + 16, window.innerHeight - tooltipRect.height - 8);
    homeTechBubbleTooltip.style.left = `${left}px`;
    homeTechBubbleTooltip.style.top = `${top}px`;
}

function isHomeTechClusterActive(cluster) {
    return Boolean(cluster)
        && homeTechPacked
        && homeTechClusterButton === cluster
        && !cluster.disabled
        && !cluster.classList.contains('is-popping');
}

function stopHomeTechClusterTooltip() {
    if (homeTechClusterTooltipInterval !== null) {
        window.clearInterval(homeTechClusterTooltipInterval);
        homeTechClusterTooltipInterval = null;
    }

    if (homeTechClusterTooltipTransitionTimer !== null) {
        window.clearTimeout(homeTechClusterTooltipTransitionTimer);
        homeTechClusterTooltipTransitionTimer = null;
    }

    if (homeTechBubbleTooltipName === homeTechClusterTooltipOwner) {
        homeTechBubbleTooltipName = null;
        homeTechBubbleTooltip?.classList.remove('home-tech-tooltip--cluster', 'is-changing', 'is-visible');
    }

    homeTechClusterTooltipPointer = null;
    homeTechClusterTooltipIndex = 0;
}

function showHomeTechClusterTooltip(cluster, event) {
    if (!isHomeTechClusterActive(cluster) || !homeTechBubbleTooltip) {
        return;
    }

    homeTechClusterTooltipPointer = { x: event.clientX, y: event.clientY };
    if (homeTechClusterTooltipInterval !== null) {
        positionHomeTechBubbleTooltip(event.clientX, event.clientY);
        return;
    }

    homeTechClusterTooltipIndex = 0;
    homeTechBubbleTooltipName = homeTechClusterTooltipOwner;
    homeTechBubbleTooltip.classList.add('home-tech-tooltip--cluster');
    homeTechBubbleTooltip.textContent = homeTechClusterTooltipMessages[homeTechClusterTooltipIndex];
    positionHomeTechBubbleTooltip(event.clientX, event.clientY);
    homeTechBubbleTooltip.classList.add('is-visible');

    homeTechClusterTooltipInterval = window.setInterval(() => {
        if (!isHomeTechClusterActive(cluster) || homeTechBubbleTooltipName !== homeTechClusterTooltipOwner) {
            stopHomeTechClusterTooltip();
            return;
        }

        homeTechClusterTooltipIndex = (homeTechClusterTooltipIndex + 1) % homeTechClusterTooltipMessages.length;
        homeTechBubbleTooltip.classList.add('is-changing');
        homeTechBubbleTooltip.textContent = homeTechClusterTooltipMessages[homeTechClusterTooltipIndex];
        if (homeTechClusterTooltipPointer) {
            positionHomeTechBubbleTooltip(homeTechClusterTooltipPointer.x, homeTechClusterTooltipPointer.y);
        }

        homeTechClusterTooltipTransitionTimer = window.setTimeout(() => {
            homeTechBubbleTooltip?.classList.remove('is-changing');
            homeTechClusterTooltipTransitionTimer = null;
        }, 100);
    }, 2000);
}

function createHomeTechBubbles() {
    if (!homeTechBubbleField) {
        return;
    }

    homeTechBubbleTooltip = document.createElement('span');
    homeTechBubbleTooltip.className = 'home-tech-tooltip';
    homeTechBubbleTooltip.setAttribute('aria-hidden', 'true');
    document.body.append(homeTechBubbleTooltip);

    const fragment = document.createDocumentFragment();
    homeTechClusterButton = document.createElement('button');
    homeTechClusterButton.type = 'button';
    homeTechClusterButton.className = 'home-tech-cluster';
    homeTechClusterButton.setAttribute('aria-label', 'Release the technology stack');
    homeTechClusterButton.title = 'Release the technology stack';
    homeTechClusterButton.addEventListener('click', releaseHomeTechStack);
    const clusterButton = homeTechClusterButton;
    clusterButton.addEventListener('pointerenter', (event) => showHomeTechClusterTooltip(clusterButton, event));
    clusterButton.addEventListener('pointermove', (event) => {
        if (homeTechClusterTooltipInterval !== null && isHomeTechClusterActive(clusterButton)) {
            homeTechClusterTooltipPointer = { x: event.clientX, y: event.clientY };
            positionHomeTechBubbleTooltip(event.clientX, event.clientY);
        }
    });
    clusterButton.addEventListener('pointerleave', stopHomeTechClusterTooltip);
    clusterButton.addEventListener('pointercancel', stopHomeTechClusterTooltip);
    fragment.append(homeTechClusterButton);

    homeTechStack.forEach(([name, slug, color, iconUrl]) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = 'home-tech-bubble';
        element.dataset.name = name;
        element.setAttribute('aria-label', `Pop ${name} bubble`);
        element.setAttribute('aria-hidden', 'true');
        element.disabled = true;
        const showTooltip = (x, y) => {
            homeTechBubbleTooltipName = name;
            homeTechBubbleTooltip.classList.remove('home-tech-tooltip--cluster', 'is-changing');
            homeTechBubbleTooltip.textContent = name;
            homeTechBubbleTooltip.classList.add('is-visible');
            positionHomeTechBubbleTooltip(x, y);
        };
        const hideTooltip = () => {
            if (homeTechBubbleTooltipName === name) {
                homeTechBubbleTooltipName = null;
                homeTechBubbleTooltip.classList.remove('is-visible');
            }
        };
        element.addEventListener('pointerenter', (event) => showTooltip(event.clientX, event.clientY));
        element.addEventListener('pointermove', (event) => {
            if (homeTechBubbleTooltipName === name) {
                showTooltip(event.clientX, event.clientY);
            }
        });
        element.addEventListener('pointerleave', hideTooltip);
        element.addEventListener('focus', () => {
            const rect = element.getBoundingClientRect();
            showTooltip(rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
        element.addEventListener('blur', hideTooltip);

        if (slug || iconUrl) {
            const image = document.createElement('img');
            image.alt = '';
            image.decoding = 'async';
            image.src = iconUrl || `https://cdn.simpleicons.org/${slug}/${color}`;
            image.addEventListener('error', () => {
                const monogram = document.createElement('span');
                monogram.className = 'home-tech-bubble-monogram';
                monogram.textContent = name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
                element.replaceChildren(monogram);
            }, { once: true });
            element.append(image);
        } else {
            const monogram = document.createElement('span');
            monogram.className = 'home-tech-bubble-monogram';
            monogram.textContent = name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
            element.append(monogram);
        }

        const scale = 0.82 + Math.random() * 0.36;
        const bubble = {
            element,
            scale,
            size: 0,
            x: 0,
            y: 0,
            vx: (0.15 + Math.random() * 0.25) * (Math.random() < 0.5 ? -1 : 1),
            vy: (0.15 + Math.random() * 0.25) * (Math.random() < 0.5 ? -1 : 1),
            phase: Math.random() * Math.PI * 2,
            dead: false,
            releasing: false,
        };
        element.classList.add('is-packed');
        element.addEventListener('click', () => {
            if (!homeTechPacked) {
                popHomeTechBubble(bubble);
            }
        });
        homeTechBubbles.push(bubble);
        fragment.append(element);
    });

    homeTechBubbleField.append(fragment);
    placeHomeTechBubbles();
}

function releaseHomeTechStack() {
    if (!homeTechPacked || !homeTechClusterButton) {
        return;
    }

    homeTechPacked = false;
    stopHomeTechClusterTooltip();
    document.dispatchEvent(new CustomEvent('kyeno:tech-stack-pop', {
        detail: { cluster: homeTechClusterButton },
    }));
    homeTechBurstStartedAt = performance.now();
    homeTechClusterButton.disabled = true;
    homeTechClusterButton.classList.add('is-popping');

    const placed = [];
    homeTechBubbles.forEach((bubble) => {
        bubble.fromX = bubble.x;
        bubble.fromY = bubble.y;
        bubble.element.classList.remove('is-packed');
        bubble.element.removeAttribute('aria-hidden');
        bubble.element.disabled = false;
        bubble.releaseDelay = Math.random() * 180;

        bubble.releasing = true;
        placeHomeTechBubble(bubble, placed);
        bubble.toX = bubble.x;
        bubble.toY = bubble.y;
        placed.push({ x: bubble.toX, y: bubble.toY, size: bubble.size });

        bubble.x = bubble.fromX;
        bubble.y = bubble.fromY;
        bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y}px, 0) scale(.55)`;
    });

    if (homeTechPrefersReducedMotion.matches) {
        homeTechBubbles.forEach((bubble) => {
            bubble.x = bubble.toX;
            bubble.y = bubble.toY;
            bubble.releasing = false;
            bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y}px, 0)`;
        });
        homeTechClusterButton.remove();
        homeTechClusterButton = null;
        return;
    }

    window.setTimeout(() => {
        homeTechClusterButton?.remove();
        homeTechClusterButton = null;
    }, 400);
}

function popHomeTechBubble(bubble) {
    if (bubble.dead || homeTechPacked) {
        return;
    }

    if (homeTechBubbleTooltipName === bubble.element.dataset.name) {
        homeTechBubbleTooltipName = null;
        homeTechBubbleTooltip.classList.remove('is-visible');
    }

    bubble.dead = true;
    bubble.releasing = false;
    bubble.element.disabled = true;
    bubble.element.classList.remove('is-packed');
    bubble.element.classList.add('is-popping');
    document.dispatchEvent(new CustomEvent('kyeno:tech-bubble-pop', {
        detail: { bubble: bubble.element, name: bubble.element.dataset.name },
    }));

    if (!homeTechPrefersReducedMotion.matches) {
        const fieldRect = homeTechBubbleField.getBoundingClientRect();
        const bubbleRect = bubble.element.getBoundingClientRect();
        const centerX = bubbleRect.left - fieldRect.left + bubbleRect.width / 2;
        const centerY = bubbleRect.top - fieldRect.top + bubbleRect.height / 2;

        for (let index = 0; index < 10; index += 1) {
            const particle = document.createElement('i');
            const angle = (index / 10) * Math.PI * 2;
            const distance = bubble.size * (0.6 + Math.random() * 0.5);
            particle.className = 'home-tech-bubble-particle';
            particle.setAttribute('aria-hidden', 'true');
            particle.style.left = `${centerX}px`;
            particle.style.top = `${centerY}px`;
            particle.style.setProperty('--particle-x', `${Math.cos(angle) * distance}px`);
            particle.style.setProperty('--particle-y', `${Math.sin(angle) * distance}px`);
            homeTechBubbleField.append(particle);
            particle.addEventListener('animationend', () => particle.remove(), { once: true });
        }
    } else {
        bubble.element.hidden = true;
    }

    window.setTimeout(() => {
        const placed = homeTechBubbles.filter((other) => other !== bubble && !other.dead);
        placeHomeTechBubble(bubble, placed);
        bubble.element.hidden = false;
        bubble.element.disabled = false;
        bubble.element.classList.remove('is-popping');
        bubble.dead = false;
        bubble.element.classList.add('is-spawning');
        window.setTimeout(() => bubble.element.classList.remove('is-spawning'), 500);
    }, 3000);
}

function animateHomeTechBubbles() {
    const homeView = document.getElementById('home');
    if (!homeTechBubbleField || !homeView?.classList.contains('active') || document.hidden || homeTechPrefersReducedMotion.matches) {
        homeTechAnimationFrame = null;
        return;
    }

    homeTechElapsed += 0.016;
    const maxX = homeTechBubbleField.clientWidth;
    const maxY = homeTechBubbleField.clientHeight;
    const now = performance.now();

    if (homeTechPacked) {
        if (homeTechClusterButton) {
            homeTechClusterButton.style.transform = `translate3d(0, ${Math.sin(homeTechElapsed) * 4}px, 0)`;
        }
        homeTechBubbles.forEach((bubble) => {
            const floatX = Math.sin(homeTechElapsed * 2 + bubble.phase) * 3;
            const floatY = Math.cos(homeTechElapsed * 2.3 + bubble.phase) * 3;
            bubble.element.style.transform = `translate3d(${bubble.x + floatX}px, ${bubble.y + floatY}px, 0) scale(.55)`;
        });

        homeTechAnimationFrame = window.requestAnimationFrame(animateHomeTechBubbles);
        return;
    }

    homeTechBubbles.forEach((bubble) => {
        if (bubble.dead || bubble.element.hidden) {
            return;
        }

        if (bubble.releasing) {
            const progress = Math.min(1, Math.max(0, (now - homeTechBurstStartedAt - bubble.releaseDelay) / 1100));
            const eased = 1 - Math.pow(1 - progress, 3);
            bubble.x = bubble.fromX + (bubble.toX - bubble.fromX) * eased;
            bubble.y = bubble.fromY + (bubble.toY - bubble.fromY) * eased;
            bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y}px, 0) scale(${0.55 + 0.45 * eased})`;

            if (progress === 1) {
                bubble.releasing = false;
            }
            return;
        }

        const boundX = Math.max(0, maxX - bubble.size);
        const boundY = Math.max(0, maxY - bubble.size - 8);
        bubble.x += bubble.vx;
        bubble.y += bubble.vy;

        if (bubble.x < 0 || bubble.x > boundX) {
            bubble.vx *= -1;
            bubble.x = Math.min(Math.max(bubble.x, 0), boundX);
        }
        if (bubble.y < 0 || bubble.y > boundY) {
            bubble.vy *= -1;
            bubble.y = Math.min(Math.max(bubble.y, 0), boundY);
        }

        const float = Math.sin(homeTechElapsed * 1.4 + bubble.phase) * 5;
        bubble.element.style.transform = `translate3d(${bubble.x}px, ${bubble.y + float}px, 0)`;
    });

    homeTechAnimationFrame = window.requestAnimationFrame(animateHomeTechBubbles);
}

function syncHomeTechBubbleAnimation(view = null) {
    const homeIsActive = view ? view.id === 'home' : document.getElementById('home')?.classList.contains('active');
    const shouldAnimate = homeIsActive && !document.hidden && !homeTechPrefersReducedMotion.matches;

    if (shouldAnimate && homeTechAnimationFrame === null) {
        homeTechAnimationFrame = window.requestAnimationFrame(animateHomeTechBubbles);
    } else if (!shouldAnimate && homeTechAnimationFrame !== null) {
        window.cancelAnimationFrame(homeTechAnimationFrame);
        homeTechAnimationFrame = null;
    }
}

createHomeTechBubbles();
document.dispatchEvent(new Event('kyeno:tech-stack-ready'));
window.addEventListener('resize', placeHomeTechBubbles);
window.addEventListener('pagehide', () => {
    stopHomeTechClusterTooltip();
    if (scrollStorageTimer) {
        window.clearTimeout(scrollStorageTimer);
        window.localStorage.setItem(scrollStorageKey, String(content.scrollTop));
        scrollStorageTimer = 0;
    }
});
document.addEventListener('visibilitychange', () => syncHomeTechBubbleAnimation());
homeTechPrefersReducedMotion.addEventListener('change', () => syncHomeTechBubbleAnimation());
syncHomeTechBubbleAnimation();

workplaceSlideNext?.addEventListener('click', advanceWorkplaceSlide);

function syncNavigation(view) {
    links.forEach((link) => {
        const active = link.dataset.view === view.id;
        link.toggleAttribute('aria-current', active);
        link.classList.toggle('is-active', active);
    });
    updateMenuIcon(view);
    syncMobileProjectPagination();
    syncHomeTechBubbleAnimation(view);
}

function updateMenuIcon(view) {
    const currentMenuIcon = document.getElementById('menu-icon');
    const navigationLink = links.find((link) => link.dataset.view === view.id);
    if (currentMenuIcon) {
        currentMenuIcon.innerHTML = `<i data-lucide="${navigationLink?.dataset.icon || 'house'}"></i>`;
        window.lucide?.createIcons();
    }
}

function showView(name, focus = false, animate = false) {
    const selected = views.find((view) => view.id === name) || views[0];
    if (selected.id !== 'projects') {
        window.dispatchEvent(new CustomEvent('kyeno:view-leaving-projects'));
    }
    if (selected.classList.contains('active') && !animate) {
        syncNavigation(selected);
        return;
    }

    const swap = () => {
        if (scrollVisualFrame) {
            window.cancelAnimationFrame(scrollVisualFrame);
            scrollVisualFrame = 0;
        }
        window.clearTimeout(scrollStorageTimer);
        scrollStorageTimer = 0;
        views.forEach((view) => {
            const active = view === selected;
            view.hidden = !active;
            view.classList.toggle('active', active);
        });
        layout?.classList.toggle('is-workplace', selected.id === 'workplace');
        syncNavigation(selected);
        syncMobileProjectPagination();
        syncWorkplaceCarousel(selected);
        window.localStorage.setItem(viewStorageKey, selected.id);
        window.localStorage.setItem(scrollStorageKey, '0');
        content.scrollTop = 0;
        if (selected.id === 'projects') {
            window.requestAnimationFrame(() => {
                updateProjectsMorph();
                updateProjectCategory();
            });
        }
        if (focus) content.focus({ preventScroll: true });
    };

    if (!animate) {
        swap();
        return;
    }

    clearTimeout(transitionTimer);
    content.classList.remove('content-switching');
    void content.offsetWidth;
    content.classList.add('content-switching');
    transitionTimer = window.setTimeout(() => {
        swap();
        window.setTimeout(() => content.classList.remove('content-switching'), 280);
    }, 235);
}

function closeAboutVideo() {
    if (!aboutVideoPanel || aboutVideoPanel.hidden) {
        return;
    }
    aboutVideo?.pause();
    aboutVideoPanel.hidden = true;
    aboutArt?.classList.remove('is-video-open');
}

links.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    closeAboutVideo();
    showView(link.dataset.view, true, true);
    menuTrigger?.setAttribute('aria-expanded', 'false');
    navigation?.classList.remove('is-open');
}));

const projectLinks = [...document.querySelectorAll('[data-project-target]')];
projectTop?.addEventListener('click', () => {
    content.scrollTo({ top: 0, behavior: 'smooth' });
});
projectLinks.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    selectProjectCategory(link);
}));

function selectProjectCategory(link) {
    const target = document.getElementById(link.dataset.projectTarget);
    if (!target) {
        return;
    }
    if (window.innerWidth <= 650) {
        const oldIndex = projectCategories.findIndex((category) => category.classList.contains('is-active'));
        const newIndex = projectCategories.findIndex((category) => category.id === target.id);
        const direction = newIndex >= oldIndex ? 'next' : 'prev';
        projectCategories.forEach((category) => {
            category.classList.remove('is-active', 'is-entering-next', 'is-entering-prev');
        });
        target.classList.add('is-active', `is-entering-${direction}`);
        window.setTimeout(() => {
            target.classList.remove('is-entering-next', 'is-entering-prev');
        }, 340);
    }
    projectLinks.forEach((item) => item.classList.toggle('is-active', item === link));
    updateProjectsMorph();
    const contentRect = content.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const islandHeight = projectIsland?.getBoundingClientRect().height || 0;
    const navigationClearance = window.innerWidth <= 650 ? 28 : 48;
    const targetScrollTop = content.scrollTop + targetRect.top - contentRect.top - islandHeight - navigationClearance;
    content.scrollTo({ top: Math.max(0, targetScrollTop), behavior: 'smooth' });
    window.requestAnimationFrame(() => {
        updateProjectsMorph();
        updateProjectCategory();
    });
}

function activateMobileProjectCategory(categoryId, direction = null) {
    if (window.innerWidth > 650) {
        return;
    }
    const oldCategory = projectCategories.find((category) => category.classList.contains('is-active'));
    const target = document.getElementById(categoryId);
    if (!target) {
        return;
    }
    const oldIndex = projectCategories.indexOf(oldCategory);
    const newIndex = projectCategories.indexOf(target);
    const resolvedDirection = direction || (newIndex >= oldIndex ? 'next' : 'prev');
    projectCategories.forEach((category) => {
        category.classList.remove('is-active', 'is-entering-next', 'is-entering-prev');
    });
    target.classList.add('is-active');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        target.classList.add(resolvedDirection === 'next' ? 'is-entering-next' : 'is-entering-prev');
        window.setTimeout(() => {
            target.classList.remove('is-entering-next', 'is-entering-prev');
        }, 340);
    }
    projectLinks.forEach((link) => {
        const active = link.dataset.projectTarget === categoryId;
        link.classList.toggle('is-active', active);
        link.setAttribute('aria-current', active ? 'true' : 'false');
    });
    projectDots.forEach((dot) => {
        const active = dot.dataset.projectDot === categoryId;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
}

document.addEventListener('kyeno:project-reveal', (event) => {
    const { projectId, categoryId } = event.detail || {};
    const target = projectId ? document.getElementById(projectId) : null;
    const category = categoryId ? document.getElementById(categoryId) : null;
    if (!target || !category) return;

    activateMobileProjectCategory(categoryId);
    requestAnimationFrame(() => {
        const contentRect = content.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        content.scrollTo({
            top: content.scrollTop + targetRect.top - contentRect.top - 32,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
        target.classList.add('is-project-targeted');
        target.focus({ preventScroll: true });
        window.setTimeout(() => target.classList.remove('is-project-targeted'), 1800);
    });
});

projectDots.forEach((dot) => {
    dot.addEventListener('click', (event) => {
        event.preventDefault();
        activateMobileProjectCategory(dot.dataset.projectDot);
    });
});

projectsView?.addEventListener('touchstart', (event) => {
    if (window.innerWidth > 650 || event.touches.length !== 1) {
        return;
    }
    const touch = event.touches[0];
    projectSwipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

projectsView?.addEventListener('touchend', (event) => {
    if (window.innerWidth > 650 || !projectSwipeStart || event.changedTouches.length !== 1) {
        projectSwipeStart = null;
        return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - projectSwipeStart.x;
    const deltaY = touch.clientY - projectSwipeStart.y;
    projectSwipeStart = null;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) {
        return;
    }
    const activeIndex = projectLinks.findIndex((link) => link.classList.contains('is-active'));
    const nextIndex = activeIndex >= 0
        ? Math.min(projectLinks.length - 1, Math.max(0, activeIndex + (deltaX < 0 ? 1 : -1)))
        : (deltaX < 0 ? 1 : 0);
    activateMobileProjectCategory(projectLinks[nextIndex].dataset.projectTarget, deltaX < 0 ? 'next' : 'prev');
}, { passive: true });

aboutPlay?.addEventListener('click', () => {
    if (!aboutVideoPanel || !aboutArt) {
        return;
    }
    aboutArt.classList.add('is-video-open');
    aboutVideoPanel.hidden = false;
    aboutVideo?.play();
});
aboutVideoClose?.addEventListener('click', () => {
    closeAboutVideo();
    aboutPlay?.focus();
});

function updateMiniVideoControls() {
    if (!aboutVideo) {
        return;
    }
    if (aboutVideoSeek) {
        const hasDuration = Number.isFinite(aboutVideo.duration) && aboutVideo.duration > 0;
        aboutVideoSeek.disabled = !hasDuration;
        aboutVideoSeek.max = String(hasDuration ? aboutVideo.duration : 0);
        if (!seekingVideo) {
            aboutVideoSeek.value = String(aboutVideo.currentTime);
        }
    }
    const formatTime = (seconds) => {
        if (!Number.isFinite(seconds)) {
            return '0:00';
        }
        const minutes = Math.floor(seconds / 60);
        return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
    };
    aboutVideoTimes.forEach((time) => {
        time.textContent = `${formatTime(aboutVideo.currentTime)} / ${formatTime(aboutVideo.duration)}`;
    });
    aboutVideoPanel?.querySelectorAll('[data-video-action="play"]').forEach((button) => {
        button.innerHTML = `<i data-lucide="${aboutVideo.paused ? 'play' : 'pause'}"></i>`;
        button.setAttribute('aria-label', aboutVideo.paused ? 'Play video' : 'Pause video');
    });
    aboutVideoPanel?.querySelectorAll('[data-video-action="mute"]').forEach((button) => {
        button.innerHTML = `<i data-lucide="${aboutVideo.muted ? 'volume-x' : 'volume-2'}"></i>`;
        button.setAttribute('aria-label', aboutVideo.muted ? 'Unmute video' : 'Mute video');
    });
    if (aboutVideoVolume) {
        aboutVideoVolume.value = String(aboutVideo.muted ? 0 : aboutVideo.volume);
    }
    window.lucide?.createIcons();
}
function flushPendingVideoSeek() {
    if (!aboutVideo || pendingVideoSeek === null || !Number.isFinite(aboutVideo.duration) || aboutVideo.duration <= 0) {
        return;
    }
    const pendingSeek = pendingVideoSeek;
    pendingVideoSeek = null;
    seekVideoTo(pendingSeek);
}

aboutVideo?.addEventListener('loadedmetadata', () => {
    updateMiniVideoControls();
    flushPendingVideoSeek();
});
aboutVideo?.addEventListener('durationchange', () => {
    updateMiniVideoControls();
    flushPendingVideoSeek();
});
aboutVideo?.addEventListener('seeked', () => {
    seekingVideo = false;
    updateMiniVideoControls();
});
aboutVideo?.addEventListener('timeupdate', updateMiniVideoControls);
aboutVideo?.addEventListener('play', updateMiniVideoControls);
aboutVideo?.addEventListener('pause', updateMiniVideoControls);
aboutVideoPanel?.querySelectorAll('[data-video-action]').forEach((button) => {
    button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!aboutVideo) {
            return;
        }
        const action = button.dataset.videoAction;
        if (action === 'play') {
            if (aboutVideo.paused) {
                aboutVideo.play();
            } else {
                aboutVideo.pause();
            }
        } else if (action === 'mute') {
            aboutVideo.muted = !aboutVideo.muted;
        }
        updateMiniVideoControls();
    });
});

function seekVideoTo(time) {
    if (!aboutVideo) {
        return;
    }
    if (!Number.isFinite(aboutVideo.duration) || aboutVideo.duration <= 0) {
        pendingVideoSeek = time;
        return;
    }
    pendingVideoSeek = null;
    aboutVideo.currentTime = Math.min(aboutVideo.duration, Math.max(0, time));
    if (aboutVideoSeek) {
        aboutVideoSeek.value = String(aboutVideo.currentTime);
    }
}

aboutVideoSeek?.addEventListener('input', (event) => {
    event.stopPropagation();
    if (aboutVideoSeek && aboutVideo && Number.isFinite(aboutVideo.duration) && aboutVideo.duration > 0 && Number.isFinite(Number(aboutVideoSeek.value))) {
        seekingVideo = true;
        seekVideoTo(Number(aboutVideoSeek.value));
    }
});
aboutVideoSeek?.addEventListener('change', () => {
    if (!aboutVideoSeek || !aboutVideo) {
        return;
    }
    const target = Number(aboutVideoSeek.value);
    if (Number.isFinite(target) && Math.abs(aboutVideo.currentTime - target) < 0.01) {
        seekingVideo = false;
        updateMiniVideoControls();
    }
});
aboutVideoVolume?.addEventListener('input', (event) => {
    event.stopPropagation();
    if (!aboutVideo) {
        return;
    }
    aboutVideo.volume = Number(aboutVideoVolume.value);
    aboutVideo.muted = aboutVideo.volume === 0;
    updateMiniVideoControls();
});
aboutVideoVolume?.addEventListener('pointerdown', (event) => event.stopPropagation());
aboutVideoPanel?.querySelectorAll('[data-video-action]').forEach((button) => {
    button.addEventListener('pointerdown', (event) => event.stopPropagation());
});

aboutVideo?.addEventListener('click', (event) => {
    if (event.target !== aboutVideo || !aboutVideo) {
        return;
    }
    if (aboutVideo.paused) {
        aboutVideo.play();
    } else {
        aboutVideo.pause();
    }
});

const introTrigger = document.getElementById('intro-trigger');
const introPanel = document.getElementById('intro-panel');
const introClose = document.getElementById('intro-close');

menuTrigger?.addEventListener('click', () => {
    const expanded = menuTrigger.getAttribute('aria-expanded') === 'true';
    menuTrigger.setAttribute('aria-expanded', String(!expanded));
    navigation.classList.toggle('is-open', !expanded);
});

introTrigger?.addEventListener('click', () => {
    showView('home');
    introPanel.hidden = false;
    introTrigger.setAttribute('aria-expanded', 'true');
    introPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
introClose?.addEventListener('click', () => {
    introPanel.hidden = true;
    introTrigger.setAttribute('aria-expanded', 'false');
    introTrigger.focus();
});

const inquiryModal = document.getElementById('inquiry-modal');
const inquiryForm = document.getElementById('inquiry-form');
if (inquiryForm && inquiryApiEndpoint) {
    inquiryForm.dataset.apiEndpoint = inquiryApiEndpoint;
}
const inquiryFormPanel = inquiryModal?.querySelector('.inquiry-form-panel');
const inquiryReviewPanel = inquiryModal?.querySelector('.inquiry-review-panel');
const inquiryStatusPanel = inquiryModal?.querySelector('.inquiry-status-panel');
const inquiryType = inquiryForm?.elements.namedItem('inquiry_type');
const inquirySubmissionToken = inquiryForm?.elements.namedItem('submission_token');
const serviceCategory = inquiryForm?.elements.namedItem('service_category');
const specificService = inquiryForm?.elements.namedItem('specific_service');
const customService = inquiryForm?.elements.namedItem('custom_service');
const specificServiceLabel = document.getElementById('specific-service-label');
const customServiceLabel = document.getElementById('custom-service-label');
const inquiryReview = inquiryModal?.querySelector('.inquiry-review');
const inquiryStatusMessage = inquiryModal?.querySelector('.inquiry-status-message');
const inquiryConfirm = inquiryModal?.querySelector('[data-inquiry-confirm]');
const inquiryErrors = inquiryModal ? [...inquiryModal.querySelectorAll('.inquiry-error')] : [];
let inquirySubmitting = false;
let inquiryLastTrigger = null;

function capitalizeNameInitials(value) {
    return value.replace(/(^|[\s'’\-])(\p{L})/gu, (match, separator, initial) => `${separator}${initial.toUpperCase()}`);
}

function createSubmissionToken() {
    if (typeof window.crypto?.randomUUID === 'function') {
        return window.crypto.randomUUID();
    }

    if (typeof window.crypto?.getRandomValues !== 'function') {
        return '';
    }

    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');

    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const cvModal = document.getElementById('cv-modal');
const cvPreviewButton = document.getElementById('cv-preview-button');
const cvModalClose = cvModal?.querySelector('.cv-modal-close');
let cvModalTimer = null;

function openCvModal() {
    if (!cvModal) {
        return;
    }
    clearTimeout(cvModalTimer);
    cvModal.classList.remove('is-closing');
    cvModal.hidden = false;
    document.body.classList.add('cv-modal-open');
    content?.classList.add('cv-modal-open');
    window.lucide?.createIcons();
    cvModalClose?.focus();
}

function closeCvModal() {
    if (!cvModal || cvModal.hidden || cvModal.classList.contains('is-closing')) {
        return;
    }
    cvModal.classList.add('is-closing');
    document.body.classList.remove('cv-modal-open');
    content?.classList.remove('cv-modal-open');
    cvModalTimer = window.setTimeout(() => {
        cvModal.hidden = true;
        cvModal.classList.remove('is-closing');
        cvPreviewButton?.focus();
    }, 220);
}

cvPreviewButton?.addEventListener('click', openCvModal);
cvModal?.querySelectorAll('[data-cv-close]').forEach((trigger) => {
    trigger.addEventListener('click', closeCvModal);
});

const serviceOptions = {
    'Software & Development': [
        'Custom Software Development',
        'Web Development',
        'Web Application Development',
        'Game Development',
        'Game Scripting',
        'Website Maintenance & Bug Fixing',
    ],
    'AI & Automation': [
        'AI Integration',
        'Workflow Automation',
        'Python Automation',
        'AI-Assisted Solutions',
    ],
    'Data & Research': [
        'Web Research',
        'Data Entry & Encoding',
        'Data Analysis',
        'Product & Competitor Research',
        'Data Organization',
    ],
    'E-commerce': [
        'Shopify Store Development',
        'Product Listing & Optimization',
        'Product Research',
        'Amazon PPC Support',
        'E-commerce Store Support',
    ],
    'Video & Motion Design': [
        'Video Editing',
        'Motion Graphics',
        'Short-Form Video Production',
        'Promotional Video Production',
    ],
    '3D & Creative Production': [
        '3D Modeling',
        '3D Animation',
        '3D Asset Creation',
        'AI Image Generation',
    ],
};

function showInquiryPanel(panel) {
    [inquiryFormPanel, inquiryReviewPanel, inquiryStatusPanel].forEach((item) => {
        if (item) {
            item.hidden = item !== panel;
        }
    });
}

function setInquiryError(message) {
    inquiryErrors.forEach((error) => {
        error.textContent = message;
        error.hidden = !message;
    });
}

function updateServiceFields() {
    if (!serviceCategory || !specificService || !customService) {
        return;
    }
    const category = serviceCategory.value;
    const others = category === 'Others';
    const options = serviceOptions[category] || [];

    specificService.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = category ? 'Select a specific service' : 'Select a category first';
    specificService.appendChild(placeholder);
    options.forEach((service) => {
        const option = document.createElement('option');
        option.value = service;
        option.textContent = service;
        specificService.appendChild(option);
    });

    specificService.disabled = !category || others;
    specificService.required = Boolean(category) && !others;
    specificServiceLabel.hidden = others;
    customServiceLabel.hidden = !others;
    customService.disabled = !others;
    customService.required = others;
    if (others) {
        customService.setAttribute('aria-required', 'true');
    } else {
        customService.removeAttribute('aria-required');
        customService.value = '';
    }
}

function resetInquiry() {
    inquiryForm?.reset();
    if (inquirySubmissionToken) {
        inquirySubmissionToken.value = createSubmissionToken();
    }
    inquiryType.value = inquiryLastTrigger?.dataset.inquiryType || 'General Inquiry';
    updateServiceFields();
    setInquiryError('');
    inquirySubmitting = false;
    if (inquiryConfirm) {
        inquiryConfirm.disabled = false;
        inquiryConfirm.removeAttribute('aria-busy');
    }
    showInquiryPanel(inquiryFormPanel);
}

function openInquiry(trigger) {
    if (!inquiryModal || !inquiryForm || !inquiryType) {
        return;
    }
    inquiryLastTrigger = trigger;
    resetInquiry();
    inquiryModal.hidden = false;
    document.body.classList.add('inquiry-open');
    window.lucide?.createIcons();
    inquiryType.focus();
}

function closeInquiry() {
    if (!inquiryModal) {
        return;
    }
    inquiryModal.hidden = true;
    document.body.classList.remove('inquiry-open');
    inquiryLastTrigger?.focus();
    inquiryLastTrigger = null;
}

function inquiryFormValues() {
    const data = new FormData(inquiryForm);
    const category = String(data.get('service_category') || '');
    const specific = String(data.get('specific_service') || '');
    const custom = String(data.get('custom_service') || '');
    return {
        full_name: capitalizeNameInitials(String(data.get('full_name') || '')),
        email: String(data.get('email') || ''),
        contact_number: String(data.get('contact_number') || ''),
        company: String(data.get('company') || ''),
        inquiry_type: String(data.get('inquiry_type') || ''),
        service_category: category,
        specific_service: category === 'Others' ? '' : specific,
        custom_service: category === 'Others' ? custom : '',
        project_title: String(data.get('project_title') || ''),
        service: category === 'Others' ? custom : specific,
        budget: String(data.get('budget') || ''),
        timeline: String(data.get('timeline') || ''),
        description: String(data.get('description') || ''),
        requirements: String(data.get('requirements') || ''),
    };
}

function inquiryApiPayload() {
    const data = new FormData(inquiryForm);
    const serviceCategoryValue = String(data.get('service_category') || '');
    const payload = {
        submission_token: String(data.get('submission_token') || ''),
        _honey: String(data.get('_honey') || ''),
        full_name: capitalizeNameInitials(String(data.get('full_name') || '').trim()),
        email: String(data.get('email') || '').trim(),
        inquiry_type: String(data.get('inquiry_type') || ''),
        service_category: serviceCategoryValue,
        description: String(data.get('description') || ''),
    };

    const optionalFields = [
        'contact_number',
        'company',
        'project_title',
        'requirements',
        'budget',
        'timeline',
    ];

    optionalFields.forEach((field) => {
        const value = String(data.get(field) || '');
        if (value.trim() !== '') {
            payload[field] = value;
        }
    });

    if (serviceCategoryValue === 'Others') {
        payload.custom_service = String(data.get('custom_service') || '').trim();
    } else {
        payload.specific_service = String(data.get('specific_service') || '');
    }

    return payload;
}

function inquiryValidationMessage(result) {
    const messages = Object.values(result?.errors || {})
        .flat()
        .filter((message) => typeof message === 'string' && message.trim() !== '')
        .slice(0, 5);

    return messages.length > 0
        ? messages.join(' ')
        : 'Please review the inquiry details and try again.';
}

function inquiryUnavailableMessage(result) {
    if (result?.message === 'The inquiry form is temporarily unavailable. Please try again later.') {
        return 'The inquiry service is temporarily unavailable. Your inquiry was not confirmed. Please try again later.';
    }

    if (result?.message === 'Your inquiry was saved, but notifications could not be queued. Please try again.') {
        return 'Your inquiry was saved, but its notifications could not be queued. You can retry with this form, or contact Kyle before submitting again.';
    }

    return 'The inquiry service could not finish processing your request. Your details are still here; please try again later.';
}

function renderInquiryReview(values) {
    if (!inquiryReview) {
        return;
    }
    const labels = [
        ['Full Name', values.full_name],
        ['Email Address', values.email],
        ['Contact Number', values.contact_number || 'Not provided'],
        ['Company', values.company || 'Not provided'],
        ['Inquiry Type', values.inquiry_type],
        ['Service Category', values.service_category],
        ['Specific Service', values.specific_service || 'Not applicable'],
        ['Describe Your Service', values.custom_service || 'Not applicable'],
        ['Project Title', values.project_title || 'Not provided'],
        ['Project Budget', values.budget || 'Not specified'],
        ['Project Timeline', values.timeline || 'Not specified'],
        ['Project Description', values.description],
        ['Project Requirements', values.requirements || 'Not provided'],
    ];
    inquiryReview.replaceChildren();
    labels.forEach(([label, value]) => {
        const title = document.createElement('dt');
        const detail = document.createElement('dd');
        title.textContent = label;
        detail.textContent = value;
        inquiryReview.append(title, detail);
    });
}

document.querySelectorAll('.inquiry-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => openInquiry(trigger));
});
serviceCategory?.addEventListener('change', updateServiceFields);
inquiryModal?.querySelectorAll('[data-inquiry-close]').forEach((trigger) => {
    trigger.addEventListener('click', closeInquiry);
});
inquiryModal?.querySelector('[data-inquiry-edit]')?.addEventListener('click', () => {
    setInquiryError('');
    showInquiryPanel(inquiryFormPanel);
    inquiryType?.focus();
});
inquiryForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    setInquiryError('');
    if (!inquiryForm.reportValidity()) {
        return;
    }
    renderInquiryReview(inquiryFormValues());
    showInquiryPanel(inquiryReviewPanel);
});
inquiryConfirm?.addEventListener('click', async () => {
    if (inquirySubmitting || !inquiryForm) {
        return;
    }

    const endpoint = inquiryForm.dataset.apiEndpoint;
    if (!endpoint) {
        setInquiryError('The inquiry service is not configured for this site. Your details are still here; please try again later.');
        return;
    }

    if (inquirySubmissionToken && !inquirySubmissionToken.value) {
        inquirySubmissionToken.value = createSubmissionToken();
    }
    if (!inquirySubmissionToken?.value) {
        setInquiryError('This browser could not prepare a secure inquiry token. Please refresh the page and try again.');
        return;
    }

    inquirySubmitting = true;
    inquiryConfirm.disabled = true;
    inquiryConfirm.setAttribute('aria-busy', 'true');
    setInquiryError('');

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            mode: 'cors',
            credentials: 'omit',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(inquiryApiPayload()),
        });
        const result = await response.json().catch(() => null);

        if (response.status === 202) {
            const acceptedMessages = new Set([
                'Your inquiry was received and notification emails were sent.',
                'Your inquiry was received and the owner was notified, but the confirmation email could not be sent yet.',
            ]);
            inquiryStatusMessage.textContent = acceptedMessages.has(result?.message)
                ? result.message
                : 'Your inquiry was received. Email notifications are processing.';
            showInquiryPanel(inquiryStatusPanel);
            return;
        }

        if (response.status === 422) {
            setInquiryError(inquiryValidationMessage(result));
        } else if (response.status === 403) {
            setInquiryError('This site was not allowed to submit the inquiry. Please contact Kyle if you believe this is an error.');
        } else if (response.status === 429) {
            setInquiryError('Too many attempts were made. Please wait a minute before retrying. Your details are still here.');
        } else if (response.status === 503) {
            setInquiryError(inquiryUnavailableMessage(result));
        } else {
            setInquiryError('The inquiry could not be processed. Your details are still here; please try again later.');
        }
    } catch {
        setInquiryError('We could not connect to the inquiry service. Your details are still here; check your connection and try again.');
    } finally {
        inquirySubmitting = false;
        inquiryConfirm.disabled = false;
        inquiryConfirm.removeAttribute('aria-busy');
    }
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && cvModal && !cvModal.hidden) {
        closeCvModal();
        return;
    }
    if (event.key === 'Escape' && inquiryModal && !inquiryModal.hidden) {
        closeInquiry();
    }
});

window.lucide?.createIcons();
const storedView = window.localStorage.getItem(viewStorageKey);
const initialView = views.find((view) => view.id === storedView) || document.querySelector('.view.active') || views[0];
if (initialView) {
    showView(initialView.id);
    const storedScroll = Number.parseInt(window.localStorage.getItem(scrollStorageKey) || '0', 10);
    if (Number.isFinite(storedScroll) && storedScroll > 0) {
        content.scrollTop = storedScroll;
    }
}

function updateProjectsMorph() {
    if (projectsHead && projectIsland) {
        const projectsActive = projectsView?.classList.contains('active');
        const morphed = projectsActive && (
            content.scrollTop > 24 ||
            projectsHead.getBoundingClientRect().top <= 24
        );
        if (morphed && projectIsland.parentNode !== document.body) {
            document.body.appendChild(projectIsland);
        } else if (!morphed && projectIsland.parentNode === document.body && projectIslandPlaceholder) {
            projectIslandPlaceholder.parentNode?.insertBefore(projectIsland, projectIslandPlaceholder.nextSibling);
        }
        projectIsland.classList.toggle('is-morphed', morphed);
        if (morphed) {
            const width = Math.min(projectIsland.getBoundingClientRect().width, window.innerWidth - 24);
            projectIsland.style.width = `${width}px`;
            const contentRect = content.getBoundingClientRect();
            projectIsland.style.left = `${contentRect.left + contentRect.width / 2}px`;
        } else {
            projectIsland.style.width = '';
            projectIsland.style.left = '';
        }
    }
}

function updateProjectCategory() {
    if (!projectCategories.length) {
        return;
    }
    if (window.innerWidth <= 650) {
        const activeCategory = projectCategories.find((category) => category.classList.contains('is-active')) || projectCategories[0];
        if (!activeCategory.classList.contains('is-active')) {
            projectCategories.forEach((category) => category.classList.remove('is-active'));
            activeCategory.classList.add('is-active');
        }
        const marker = content.getBoundingClientRect().top + 140;
        const categoryReached = projectCategories.some((category) => category.getBoundingClientRect().top <= marker);
        projectLinks.forEach((link) => {
            const active = categoryReached && link.dataset.projectTarget === activeCategory.id;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
        projectDots.forEach((dot) => {
            const active = categoryReached && dot.dataset.projectDot === activeCategory.id;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        return;
    }
    const marker = content.getBoundingClientRect().top + 140;
    let activeCategory = null;
    projectCategories.forEach((category) => {
        if (category.getBoundingClientRect().top <= marker) {
            activeCategory = category;
        }
    });
    projectLinks.forEach((link) => {
        const active = activeCategory && link.dataset.projectTarget === activeCategory.id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
    });
    projectDots.forEach((dot) => {
        const active = activeCategory && dot.dataset.projectDot === activeCategory.id;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
}

content.addEventListener('scroll', () => {
    if (!scrollVisualFrame) {
        scrollVisualFrame = window.requestAnimationFrame(() => {
            scrollVisualFrame = 0;
            updateProjectsMorph();
            updateProjectCategory();
        });
    }
    window.clearTimeout(scrollStorageTimer);
    scrollStorageTimer = window.setTimeout(() => {
        window.localStorage.setItem(scrollStorageKey, String(content.scrollTop));
        scrollStorageTimer = 0;
    }, 160);
}, { passive: true });
updateProjectsMorph();
updateProjectCategory();
syncMobileProjectPagination();
window.addEventListener('resize', () => {
    updateProjectsMorph();
    syncMobileProjectPagination();
});
