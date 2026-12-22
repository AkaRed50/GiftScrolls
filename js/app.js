const gridTop = document.getElementById('grid-top');
const gridBottom = document.getElementById('grid-bottom');
const curtain = document.getElementById('curtain');
const curtainBtn = document.getElementById('curtainBtn');

const SCROLL_CLOSE_MS = 1200;

function measureCardHeight(card) {
    const body = card.querySelector('.body');
    const content = card.querySelector('.content');
    if (!body || !content) return 560;

    const rollersHeight = 48;
    const verticalPadding = 62;
    const targetHeight = Math.max(content.scrollHeight + verticalPadding, 460);
    body.style.setProperty('--scroll-height', `${targetHeight}px`);
    return targetHeight + rollersHeight;
}

// Reserve 1x deployed row height on both grids so opening scrolls never shift siblings or footer
function syncRowReservations() {
    const isTwoCols = window.matchMedia('(min-width: 768px)').matches;

    [gridTop, gridBottom].forEach((row) => {
        if (!row) return;

        if (!isTwoCols) {
            row.style.minHeight = '';
            return;
        }

        const cards = Array.from(row.querySelectorAll('.scroll'));
        if (cards.length === 0) return;

        const maxOpenHeight = Math.max(...cards.map(measureCardHeight));
        row.style.minHeight = `${maxOpenHeight}px`;
    });
}

function bindHeightObservers(card) {
    const img = card.querySelector('.photo');
    if (img) {
        const onMediaReady = () => {
            measureCardHeight(card);
            syncRowReservations();
        };
        img.addEventListener('load', onMediaReady);
        img.addEventListener('error', onMediaReady);
    }

    if (typeof ResizeObserver !== 'undefined') {
        const content = card.querySelector('.content');
        if (content) {
            const observer = new ResizeObserver(() => {
                measureCardHeight(card);
                syncRowReservations();
            });
            observer.observe(content);
        }
    }
}

function createScrollElement(item, isOpen) {
    const card = document.createElement('article');
    card.className = `scroll ${isOpen ? 'open' : 'closed'}`;
    card.dataset.id = item.id;

    const fallbackImg = `https://placehold.co/640x480/8f1414/f9f3e6?text=Gift+${encodeURIComponent(item.id)}`;
    const linkMarkup = item.url
        ? `<a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn">Ir a la web →</a>`
        : '';

    card.innerHTML = `
        <div class="scroll-inner">
            <div class="closed-pair" role="button" tabindex="0" aria-label="Open scroll ${item.num}">
                <div class="roller">
                    <div class="band band-left"></div>
                    <div class="band band-right"></div>
                </div>
                <div class="roller">
                    <div class="band band-left"></div>
                    <div class="band band-right"></div>
                </div>
                <div class="center-band">
                    <span class="seal">${item.num}</span>
                </div>
            </div>

            <div class="open-pair">
                <div class="roller">
                    <div class="band band-left"></div>
                    <div class="band band-right"></div>
                </div>

                <div class="body">
                    <div class="corner tl"></div>
                    <div class="corner tr"></div>
                    <div class="corner bl"></div>
                    <div class="corner br"></div>

                    <div class="content">
                        <div class="polaroid">
                            <img src="${item.img}" alt="Gift ${item.num}" class="photo" onerror="this.onerror=null;this.src='${fallbackImg}'">
                        </div>

                        <p class="quote">${item.quote}</p>

                        ${linkMarkup}
                    </div>
                </div>

                <div class="roller roller-bottom" role="button" tabindex="0" title="Close scroll" aria-label="Close scroll ${item.num}">
                    <div class="band band-left"></div>
                    <div class="band band-right"></div>
                </div>
            </div>
        </div>
    `;

    measureCardHeight(card);
    bindHeightObservers(card);

    const closedTrigger = card.querySelector('.closed-pair');
    const closeTrigger = card.querySelector('.roller-bottom');
    const body = card.querySelector('.body');
    let closeTimer = null;

    const finishClose = () => {
        if (closeTimer) {
            window.clearTimeout(closeTimer);
            closeTimer = null;
        }
        card.classList.remove('open', 'is-closing');
        card.classList.add('closed');
        if (body) {
            body.style.maxHeight = '';
            body.style.paddingTop = '';
            body.style.paddingBottom = '';
            body.style.opacity = '';
        }
        delete card.dataset.closing;
    };

    const openScroll = (e) => {
        e.stopPropagation();
        if (card.dataset.closing === 'true') {
            finishClose();
        }
        if (card.classList.contains('open')) return;

        const measured = measureCardHeight(card);
        syncRowReservations();
        card.classList.remove('closed', 'is-closing');
        card.classList.add('open');

        if (body) {
            body.style.maxHeight = '0px';
            body.style.paddingTop = '0px';
            body.style.paddingBottom = '0px';
            body.style.opacity = '0';
            void body.offsetHeight;

            requestAnimationFrame(() => {
                body.style.maxHeight = `${measured}px`;
                body.style.paddingTop = '26px';
                body.style.paddingBottom = '36px';
                body.style.opacity = '1';
            });

            const onOpenEnd = (ev) => {
                if (ev.target !== body || ev.propertyName !== 'max-height') return;
                body.removeEventListener('transitionend', onOpenEnd);
                if (card.classList.contains('open') && card.dataset.closing !== 'true') {
                    body.style.maxHeight = 'none';
                }
            };
            body.addEventListener('transitionend', onOpenEnd);
        }

        const ids = getOpenIds();
        if (!ids.includes(item.id)) {
            ids.push(item.id);
            saveOpenIds(ids);
        }

        const rect = card.getBoundingClientRect();
        const x = e.clientX || rect.left + rect.width / 2;
        const y = e.clientY || rect.top + 22;
        spawnSparkles(x, y);
    };

    const closeScroll = (e) => {
        e.stopPropagation();
        if (!card.classList.contains('open') || card.dataset.closing === 'true') return;

        card.dataset.closing = 'true';
        card.classList.add('is-closing');

        if (body) {
            const currentHeight = Math.max(body.scrollHeight, measureCardHeight(card));
            body.style.maxHeight = `${currentHeight}px`;
            body.style.paddingTop = '26px';
            body.style.paddingBottom = '36px';
            body.style.opacity = '1';
            void body.offsetHeight;

            requestAnimationFrame(() => {
                body.style.maxHeight = '0px';
                body.style.paddingTop = '0px';
                body.style.paddingBottom = '0px';
                body.style.opacity = '0';
            });

            const onCloseEnd = (ev) => {
                if (ev.target !== body || ev.propertyName !== 'max-height') return;
                body.removeEventListener('transitionend', onCloseEnd);
                finishClose();
            };
            body.addEventListener('transitionend', onCloseEnd);
        }

        const ids = getOpenIds().filter((id) => id !== item.id);
        saveOpenIds(ids);

        closeTimer = window.setTimeout(finishClose, SCROLL_CLOSE_MS + 100);
    };

    closedTrigger.addEventListener('click', openScroll);
    closedTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openScroll(e);
        }
    });

    closeTrigger.addEventListener('click', closeScroll);
    closeTrigger.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            closeScroll(e);
        }
    });

    return card;
}

function initCurtain() {
    if (!curtain || !curtainBtn) return;

    curtainBtn.addEventListener('click', () => {
        curtain.classList.add('open');
        document.body.classList.remove('curtain-locked');
        window.scrollTo({ top: 0, behavior: 'instant' });
        setAudioPlaying(true);
        setTimeout(() => curtain.classList.add('hidden'), 950);
    });
}

function init() {
    if (!gridTop || !gridBottom) return;

    gridTop.innerHTML = '';
    gridBottom.innerHTML = '';

    GIFTS.forEach((item, index) => {
        const card = createScrollElement(item, false);
        if (index < 2) {
            gridTop.appendChild(card);
        } else {
            gridBottom.appendChild(card);
        }
    });

    syncRowReservations();
    window.addEventListener('resize', syncRowReservations);
    initCurtain();
}

init();