import '../../css/components/project-overview.css';

const projectsView = document.getElementById('projects');
const modal = projectsView?.querySelector('[data-project-overview-modal]');
const imagePreview = projectsView?.querySelector('[data-project-image-preview]');
const appLayout = document.querySelector('.layout');

// Keep the full-page project panel outside the animated view transform so its
// fixed positioning can line up with the content area rather than the view.
if (modal && appLayout) appLayout.append(modal);
if (imagePreview && appLayout) appLayout.append(imagePreview);

if (projectsView && modal) {
    const dialog = modal.querySelector('.project-overview-dialog');
    const closeButton = modal.querySelector('.project-overview-close');
    const previewImage = imagePreview.querySelector('[data-project-image-preview-image]');
    const previewClose = imagePreview.querySelector('.project-image-preview-close');
    const title = modal.querySelector('[data-project-overview-title]');
    const category = modal.querySelector('[data-project-overview-category]');
    const meta = modal.querySelector('[data-project-overview-meta]');
    const summary = modal.querySelector('[data-project-overview-summary]');
    const overview = modal.querySelector('[data-project-overview-description]');
    const image = modal.querySelector('[data-project-overview-image]');
    const thumbnails = modal.querySelector('[data-project-overview-thumbnails]');
    const servicesBlock = modal.querySelector('[data-project-services-block]');
    const services = modal.querySelector('[data-project-services]');
    const skillsBlock = modal.querySelector('[data-project-skills-block]');
    const skillsHeading = modal.querySelector('[data-project-skills-heading]');
    const skills = modal.querySelector('[data-project-skills]');
    const deliverablesBlock = modal.querySelector('[data-project-deliverables-block]');
    const deliverables = modal.querySelector('[data-project-deliverables]');
    let opener = null;
    let activeGallery = [];
    let activeImageIndex = 0;
    let activeImageTitle = '';

    function fillTags(container, value) {
        container.replaceChildren();
        value.split('|').filter(Boolean).forEach((label) => {
            const tag = document.createElement('span');
            tag.textContent = label;
            container.append(tag);
        });
    }

    function showImage(src, alt, selectedButton = null) {
        activeImageIndex = Math.max(0, activeGallery.indexOf(src));
        image.src = src;
        image.alt = alt;
        thumbnails.querySelectorAll('button').forEach((button) => {
            const selected = button === selectedButton;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
    }

    function openOverview(button) {
        opener = button;
        dialog.inert = false;
        const gallery = button.dataset.projectGallery.split('|').filter(Boolean);
        activeGallery = gallery.length ? gallery : [button.dataset.projectImage];
        activeImageTitle = button.dataset.projectTitle;
        const servicesValue = button.dataset.projectServices || '';
        const skillsValue = button.dataset.projectSkills || '';
        const deliverablesValue = button.dataset.projectDeliverables || '';
        const organization = button.dataset.projectOrganization || '';
        const role = button.dataset.projectRole || '';

        category.textContent = button.dataset.projectBadge || button.dataset.projectCategory;
        title.textContent = button.dataset.projectTitle;
        meta.textContent = organization && role
            ? `${organization} · ${role}`
            : button.dataset.projectMeta;
        summary.textContent = button.dataset.projectSummary;
        overview.textContent = button.dataset.projectOverviewCopy;

        fillTags(services, servicesValue);
        servicesBlock.hidden = !servicesValue;
        fillTags(skills, skillsValue);
        skillsBlock.hidden = !skillsValue;
        skillsHeading.textContent = button.dataset.projectSkillsHeading || 'Skills & Tools';
        deliverables.replaceChildren();
        deliverablesValue.split('|').filter(Boolean).forEach((label, index) => {
            const card = document.createElement('div');
            card.className = 'project-overview-deliverable';
            const icon = document.createElement('span');
            icon.className = `project-overview-deliverable-icon is-${index === 0 ? 'csv' : 'image'}`;
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = index === 0 ? '▤' : '▧';
            const name = document.createElement('strong');
            name.textContent = label;
            const type = document.createElement('small');
            type.textContent = index === 0 ? 'Structured product data' : 'Visual assets';
            card.append(icon, name, type);
            deliverables.append(card);
        });
        deliverablesBlock.hidden = !deliverablesValue;

        thumbnails.replaceChildren();
        gallery.forEach((src, index) => {
            if (gallery.length < 2) return;
            const thumbnail = document.createElement('button');
            thumbnail.className = 'project-overview-thumbnail';
            thumbnail.type = 'button';
            thumbnail.setAttribute('aria-label', `Show project image ${index + 1}`);
            thumbnail.addEventListener('click', () => showImage(src, button.dataset.projectTitle, thumbnail));
            const thumbnailImage = document.createElement('img');
            thumbnailImage.src = src;
            thumbnailImage.alt = '';
            thumbnailImage.loading = 'lazy';
            thumbnail.append(thumbnailImage);
            thumbnails.append(thumbnail);
        });
        thumbnails.hidden = gallery.length < 2;
        showImage(gallery[0] || button.dataset.projectImage, button.dataset.projectTitle, thumbnails.querySelector('button'));
        modal.hidden = false;
        document.body.classList.add('project-overview-open');
        closeButton.focus();
    }

    function closeOverview() {
        if (modal.hidden) return;
        imagePreview.hidden = true;
        dialog.inert = false;
        modal.hidden = true;
        document.body.classList.remove('project-overview-open');
        opener?.focus({ preventScroll: true });
        opener = null;
    }

    function showPreviewImage(index) {
        if (!activeGallery.length) return;
        activeImageIndex = (index + activeGallery.length) % activeGallery.length;
        previewImage.src = activeGallery[activeImageIndex];
        previewImage.alt = `${activeImageTitle} — image ${activeImageIndex + 1}`;
    }

    function openImagePreview() {
        showPreviewImage(activeImageIndex);
        dialog.inert = true;
        imagePreview.hidden = false;
        previewClose.focus();
    }

    function closeImagePreview() {
        if (imagePreview.hidden) return;
        imagePreview.hidden = true;
        dialog.inert = false;
        modal.querySelector('[data-project-image-open]').focus({ preventScroll: true });
    }

    modal.querySelector('[data-project-image-open]').addEventListener('click', openImagePreview);
    imagePreview.addEventListener('click', (event) => {
        const close = event.target.closest('[data-image-preview-close]');
        const direction = event.target.closest('[data-image-preview-direction]');
        if (close) closeImagePreview();
        if (direction) showPreviewImage(activeImageIndex + (direction.dataset.imagePreviewDirection === 'next' ? 1 : -1));
    });

    projectsView.addEventListener('click', (event) => {
        const button = event.target.closest('[data-project-overview]');
        if (button) openOverview(button);
    });
    modal.addEventListener('click', (event) => {
        if (event.target.closest('[data-project-overview-close]')) closeOverview();
    });

    window.addEventListener('kyeno:view-leaving-projects', closeOverview);

    document.addEventListener('keydown', (event) => {
        if (modal.hidden) return;
        if (!imagePreview.hidden) {
            if (event.key === 'Escape') {
                event.preventDefault();
                closeImagePreview();
            } else if (event.key === 'ArrowRight') {
                showPreviewImage(activeImageIndex + 1);
            } else if (event.key === 'ArrowLeft') {
                showPreviewImage(activeImageIndex - 1);
            } else if (event.key === 'Tab') {
                const focusables = [...imagePreview.querySelectorAll('button:not([disabled]):not([tabindex="-1"])')];
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            closeOverview();
            return;
        }
        if (event.key !== 'Tab') return;
        const focusables = [...dialog.querySelectorAll('button:not([disabled]),a[href]')];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
}
