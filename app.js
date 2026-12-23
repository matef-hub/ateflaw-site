// script.js

// Mobile Menu Toggle
function toggleMenu() {
    const nav = document.getElementById('navLinks');
    const menuButton = document.querySelector('.hamburger');

    nav.classList.toggle('active');

    if (menuButton) {
        menuButton.setAttribute('aria-expanded', nav.classList.contains('active'));
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const hash = this.getAttribute('href');

        if (!hash || hash === '#') {
            e.preventDefault();
            return;
        }

        e.preventDefault();
        const target = document.querySelector(hash);

        if(target) {
            target.scrollIntoView({ behavior: 'smooth' });
            // Close mobile menu if open
            const nav = document.getElementById('navLinks');
            const menuButton = document.querySelector('.hamburger');

            nav.classList.remove('active');

            if (menuButton) {
                menuButton.setAttribute('aria-expanded', 'false');
            }
        }
    });
});

// Optional: Add "active" class to navbar on scroll
window.addEventListener('scroll', function() {
    const header = document.querySelector('header');
    header.classList.toggle('scrolled', window.scrollY > 0);
});
