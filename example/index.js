// Mobile nav: the hamburger toggles a bottom sheet (see the
// max-width media query in index.css)
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

function setNavOpen(open) {
    document.body.classList.toggle('nav-open', open);
    navToggle.setAttribute('aria-expanded', open);
}

navToggle.addEventListener('click', () => {
    setNavOpen(!document.body.classList.contains('nav-open'));
});

// tapping a link, the dimmed page behind the sheet, or Escape closes it
siteNav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setNavOpen(false);
});

document.addEventListener('click', (e) => {
    if (
        document.body.classList.contains('nav-open') &&
        !e.target.closest('#site-nav') &&
        !e.target.closest('.nav-toggle')
    ) {
        setNavOpen(false);
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setNavOpen(false);
});

// Desktop "More" dropdown
const more = document.querySelector('.more');
const moreToggle = document.querySelector('.more-toggle');

function setMoreOpen(open) {
    more.classList.toggle('open', open);
    moreToggle.setAttribute('aria-expanded', open);
}

moreToggle.addEventListener('click', () => {
    setMoreOpen(!more.classList.contains('open'));
});

// clicking a link, clicking elsewhere, or Escape closes it
document.addEventListener('click', (e) => {
    if (!e.target.closest('.more') || e.target.closest('.more-menu a')) {
        setMoreOpen(false);
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMoreOpen(false);
});
