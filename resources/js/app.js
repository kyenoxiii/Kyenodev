import './bootstrap';

const views = [...document.querySelectorAll('.view')];
const links = [...document.querySelectorAll('[data-view]')];
const content = document.getElementById('top');
const layout = document.querySelector('.layout');
const menuTrigger = document.getElementById('menu-trigger');
const navigation = document.getElementById('main-navigation');
const projectsView = document.getElementById('projects');
const workplaceView = document.getElementById('workplace');
const workplaceCarousel = workplaceView?.querySelector('[data-workplace-carousel]');
const workplaceSlides = workplaceCarousel ? [...workplaceCarousel.querySelectorAll('[data-workplace-slide]')] : [];
const workplaceSlideNext = workplaceCarousel?.querySelector('[data-workplace-slide-next]');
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
let transitionTimer;
let workplaceCarouselTimer = null;
let workplaceSlideIndex = 0;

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

workplaceSlideNext?.addEventListener('click', advanceWorkplaceSlide);

function syncNavigation(view) {
    links.forEach((link) => {
        const active = link.dataset.view === view.id;
        link.toggleAttribute('aria-current', active);
        link.classList.toggle('is-active', active);
    });
    updateMenuIcon(view);
    syncMobileProjectPagination();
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
    if (selected.classList.contains('active') && !animate) {
        syncNavigation(selected);
        return;
    }

    const swap = () => {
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
    const islandHeight = projectIsland?.classList.contains('is-morphed')
        ? projectIsland.getBoundingClientRect().height
        : 0;
    const targetScrollTop = content.scrollTop + targetRect.top - contentRect.top - islandHeight - 28;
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
const inquiryFormPanel = inquiryModal?.querySelector('.inquiry-form-panel');
const inquiryReviewPanel = inquiryModal?.querySelector('.inquiry-review-panel');
const inquiryStatusPanel = inquiryModal?.querySelector('.inquiry-status-panel');
const inquiryType = inquiryForm?.elements.namedItem('inquiry_type');
const inquirySubject = inquiryForm?.elements.namedItem('_subject');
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
        full_name: String(data.get('full_name') || ''),
        email: String(data.get('email') || ''),
        inquiry_type: String(data.get('inquiry_type') || ''),
        service_category: category,
        specific_service: category === 'Others' ? '' : specific,
        custom_service: category === 'Others' ? custom : '',
        service: category === 'Others' ? custom : specific,
        budget: String(data.get('budget') || ''),
        timeline: String(data.get('timeline') || ''),
        description: String(data.get('description') || ''),
    };
}

function renderInquiryReview(values) {
    if (!inquiryReview) {
        return;
    }
    const labels = [
        ['Full Name', values.full_name],
        ['Email Address', values.email],
        ['Inquiry Type', values.inquiry_type],
        ['Service Category', values.service_category],
        ['Specific Service', values.specific_service || 'Not applicable'],
        ['Describe Your Service', values.custom_service || 'Not applicable'],
        ['Project Budget', values.budget || 'Not specified'],
        ['Project Timeline', values.timeline || 'Not specified'],
        ['Project Description', values.description],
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
    inquirySubmitting = true;
    inquiryConfirm.disabled = true;
    inquiryConfirm.setAttribute('aria-busy', 'true');
    setInquiryError('');
    inquirySubject.value = `Portfolio inquiry: ${inquiryType.value}`;
    try {
        const response = await fetch(inquiryForm.action, {
            method: 'POST',
            body: new FormData(inquiryForm),
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) {
            throw new Error('The inquiry could not be sent.');
        }
        inquiryStatusMessage.textContent = 'Your message is on its way. I’ll be in touch as soon as possible.';
        showInquiryPanel(inquiryStatusPanel);
    } catch (error) {
        setInquiryError(error instanceof Error ? error.message : 'The inquiry could not be sent. Please try again.');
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
        projectLinks.forEach((link) => {
            const active = link.dataset.projectTarget === activeCategory.id;
            link.classList.toggle('is-active', active);
            link.setAttribute('aria-current', active ? 'true' : 'false');
        });
        projectDots.forEach((dot) => {
            const active = dot.dataset.projectDot === activeCategory.id;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        return;
    }
    const marker = content.getBoundingClientRect().top + 140;
    let activeCategory = projectCategories[0];
    projectCategories.forEach((category) => {
        if (category.getBoundingClientRect().top <= marker) {
            activeCategory = category;
        }
    });
    projectLinks.forEach((link) => {
        const active = link.dataset.projectTarget === activeCategory.id;
        link.classList.toggle('is-active', active);
        link.setAttribute('aria-current', active ? 'true' : 'false');
    });
    projectDots.forEach((dot) => {
        const active = dot.dataset.projectDot === activeCategory.id;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
}

content.addEventListener('scroll', () => {
    window.localStorage.setItem(scrollStorageKey, String(content.scrollTop));
    updateProjectsMorph();
    updateProjectCategory();
}, { passive: true });
updateProjectsMorph();
updateProjectCategory();
syncMobileProjectPagination();
window.addEventListener('resize', () => {
    updateProjectsMorph();
    syncMobileProjectPagination();
});
