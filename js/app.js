// Reliance Infotech Custom JS
(function() {
    // Preloader is handled gracefully in active.js
})();

// Sticky navbar on scroll
window.addEventListener('scroll', function() {
    var header = document.getElementById('ve-sticky');
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
});

// Mobile menu toggle with smooth animation
var toggler = document.getElementById('ve-toggle');
var mobileMenu = document.getElementById('ve-mobile-menu');
if (toggler && mobileMenu) {
    toggler.addEventListener('click', function() {
        mobileMenu.classList.toggle('open');
        toggler.classList.toggle('active');
    });
    // Close menu when a link is clicked
    mobileMenu.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', function() {
            mobileMenu.classList.remove('open');
            toggler.classList.remove('active');
        });
    });
}

// Counter animation
function animateCounters() {
    var counters = document.querySelectorAll('.counter');
    counters.forEach(function(counter) {
        var target = parseInt(counter.getAttribute('data-count'));
        var count = 0;
        var duration = 2000;
        var step = target / (duration / 16);
        var timer = setInterval(function() {
            count += step;
            if (count >= target) {
                counter.textContent = target.toLocaleString();
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(count).toLocaleString();
            }
        }, 16);
    });
}

// Trigger counters when in view
var counterSection = document.querySelector('.ve-counter-section');
if (counterSection) {
    var triggered = false;
    var observer = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting && !triggered) {
            triggered = true;
            animateCounters();
        }
    }, { threshold: 0.3 });
    observer.observe(counterSection);
}

// FAQ accordion toggle
document.querySelectorAll('.ve-faq-q').forEach(function(q) {
    q.addEventListener('click', function() {
        var item = this.closest('.ve-faq-item');
        var wasOpen = item.classList.contains('open');
        document.querySelectorAll('.ve-faq-item').forEach(function(i) { i.classList.remove('open'); });
        if (!wasOpen) item.classList.add('open');
    });
});

// Desktop navbar click-to-toggle vertical dropdowns
document.querySelectorAll('.ve-nav .has-drop > a').forEach(function(link) {
    link.addEventListener('click', function(e) {
        if (window.innerWidth >= 992) {
            var parent = this.parentElement;
            if (!parent.classList.contains('open')) {
                e.preventDefault();
                document.querySelectorAll('.ve-nav .has-drop.open').forEach(function(el) {
                    if (el !== parent) el.classList.remove('open');
                });
                parent.classList.add('open');
            }
        }
    });
});
document.addEventListener('click', function(e) {
    if (!e.target.closest('.ve-nav .has-drop')) {
        document.querySelectorAll('.ve-nav .has-drop.open').forEach(function(el) {
            el.classList.remove('open');
        });
    }
});
