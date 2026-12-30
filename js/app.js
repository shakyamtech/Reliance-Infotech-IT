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

// Interactive Smartboard Spotlight Carousel
(function() {
    var box = document.querySelector('.ve-sb-visual');
    if (!box) return;
    var slides = box.querySelectorAll('.ve-sb-slide');
    var dots = box.querySelectorAll('.ve-sb-dot');
    var prevBtn = box.querySelector('.ve-sb-prev');
    var nextBtn = box.querySelector('.ve-sb-next');
    if (slides.length <= 1) return;

    var current = 0;
    var timer = null;

    function showSlide(idx) {
        current = (idx + slides.length) % slides.length;
        slides.forEach(function(s, i) { s.classList.toggle('active', i === current); });
        dots.forEach(function(d, i) { d.classList.toggle('active', i === current); });
    }

    function startAuto() {
        stopAuto();
        timer = setInterval(function() { showSlide(current + 1); }, 4200);
    }

    function stopAuto() {
        if (timer) { clearInterval(timer); timer = null; }
    }

    if (prevBtn) prevBtn.addEventListener('click', function() { showSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function() { showSlide(current + 1); startAuto(); });
    dots.forEach(function(d, i) {
        d.addEventListener('click', function() { showSlide(i); startAuto(); });
    });

    box.addEventListener('mouseenter', stopAuto);
    box.addEventListener('mouseleave', startAuto);

    startAuto();
})();

// Hero Right-Panel Auto-Sliding Showcase
(function() {
    var heroRight = document.querySelector('.ve-hero-right');
    if (!heroRight) return;
    var slides = heroRight.querySelectorAll('.ve-hero-slide');
    var dots = heroRight.querySelectorAll('.ve-hero-slide-dot');
    var textSlides = document.querySelectorAll('#veHeroTextRotator .ve-hero-text-slide');
    if (slides.length <= 1) return;

    var current = 0;
    var animPresets = ['classic', 'editorial', 'wipe', 'split', 'depth'];
    var textRotator = document.getElementById('veHeroTextRotator');
    var timer = null;

    if (textRotator) {
        var now = new Date();
        var localDay = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
        var dailyAnim = animPresets[((localDay % animPresets.length) + animPresets.length) % animPresets.length];
        textRotator.setAttribute('data-anim', dailyAnim);
    }

    function go(idx) {
        current = (idx + slides.length) % slides.length;
        slides.forEach(function(s, i) { s.classList.toggle('active', i === current); });
        dots.forEach(function(d, i) { d.classList.toggle('active', i === current); });
        if (textSlides.length > 0) {
            var textIdx = current % textSlides.length;
            textSlides.forEach(function(ts, i) { ts.classList.toggle('active', i === textIdx); });
        }
    }

    function start() {
        stop();
        timer = setInterval(function() { go(current + 1); }, 3600);
    }

    function stop() {
        if (timer) { clearInterval(timer); timer = null; }
    }

    dots.forEach(function(d, i) {
        d.addEventListener('click', function() { go(i); start(); });
    });
    if (textRotator) {
        textRotator.addEventListener('click', function() { go(current + 1); start(); });
    }
    heroRight.addEventListener('mouseenter', stop);
    heroRight.addEventListener('mouseleave', start);

    start();
})();

// Contact Map "Copy Link" button
(function() {
    var copyBtn = document.getElementById('veCopyMapLink');
    if (!copyBtn) return;
    copyBtn.addEventListener('click', function() {
        var url = copyBtn.getAttribute('data-map-url') || 'https://maps.google.com/?q=27.7066857,85.3198201';
        var label = copyBtn.querySelector('span');
        var icon = copyBtn.querySelector('i');
        var markCopied = function() {
            copyBtn.classList.add('copied');
            if (label) label.textContent = 'Copied!';
            if (icon) icon.className = 'fa fa-check';
            setTimeout(function() {
                copyBtn.classList.remove('copied');
                if (label) label.textContent = 'Copy Link';
                if (icon) icon.className = 'fa fa-clone';
            }, 2200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(markCopied).catch(function() {
                var ta = document.createElement('textarea');
                ta.value = url;
                document.body.appendChild(ta);
                ta.select();
                try { document.execCommand('copy'); } catch (e) {}
                document.body.removeChild(ta);
                markCopied();
            });
        } else {
            var ta = document.createElement('textarea');
            ta.value = url;
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            markCopied();
        }
    });
})();

// Package-Wise Quote Cards & Custom Checklist Estimator (contact.html)
(function() {
    var pkgCards = document.querySelectorAll('.ve-qpkg-card');
    var formSection = document.getElementById('quote-form');
    var subjectEl = document.getElementById('contactSubject');
    var messageEl = document.getElementById('contactMessage');
    var applyBtn = document.getElementById('estApplyBtn');
    var summaryEl = document.getElementById('estSummary');
    var orgEl = document.getElementById('estOrgType');
    var estItems = document.querySelectorAll('.ve-est-item');

    function scrollToForm() {
        if (formSection) {
            formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setTimeout(function() {
                var nameInput = document.getElementById('contactName');
                if (nameInput) nameInput.focus();
            }, 600);
        }
    }

    // One-click package selection
    pkgCards.forEach(function(card) {
        var btn = card.querySelector('.ve-qpkg-btn');
        if (!btn) return;
        btn.addEventListener('click', function() {
            pkgCards.forEach(function(c) { c.classList.remove('selected'); });
            card.classList.add('selected');

            var subj = card.getAttribute('data-pkg-subject') || '';
            var detail = card.getAttribute('data-pkg-detail') || '';
            if (subjectEl && subj) {
                for (var i = 0; i < subjectEl.options.length; i++) {
                    if (subjectEl.options[i].value === subj) {
                        subjectEl.selectedIndex = i;
                        break;
                    }
                }
            }
            if (messageEl && detail) {
                messageEl.value = detail;
            }
            scrollToForm();
        });
    });

    // Auto-select package when navigated with ?pkg=smartboard or ?pkg=digital
    var params = new URLSearchParams(window.location.search);
    var pkgParam = params.get('pkg');
    if (pkgParam && pkgCards.length > 0) {
        var matchCard = document.querySelector('.ve-qpkg-card[data-pkg-key="' + pkgParam + '"]');
        if (matchCard) {
            pkgCards.forEach(function(c) { c.classList.remove('selected'); });
            matchCard.classList.add('selected');
            var pSubj = matchCard.getAttribute('data-pkg-subject') || '';
            var pDetail = matchCard.getAttribute('data-pkg-detail') || '';
            if (subjectEl && pSubj) subjectEl.value = pSubj;
            if (messageEl && pDetail) messageEl.value = pDetail;
        }
    }

    // Checklist state & live summary
    function updateChecklistSummary() {
        if (!summaryEl) return;
        var selected = [];
        estItems.forEach(function(item) {
            var chk = item.querySelector('.ve-est-check');
            var qty = item.querySelector('.ve-est-qty');
            var isChecked = chk && chk.checked;
            item.classList.toggle('checked', isChecked);
            if (isChecked) {
                var q = Math.max(1, parseInt(qty ? qty.value : '1', 10) || 1);
                selected.push(chk.value + ' x ' + q);
            }
        });
        var isNe = window.RelianceI18n && window.RelianceI18n.getLang() === 'ne';
        if (selected.length === 0) {
            summaryEl.textContent = isNe
                ? 'कोटेशन सूची बनाउन माथिबाट सामान छान्नुहोस्।'
                : 'Select items above to build your quotation list.';
        } else {
            summaryEl.textContent = isNe
                ? 'छानिएका सामग्री (' + selected.length + '): ' + selected.join(', ')
                : 'Selected (' + selected.length + '): ' + selected.join(', ');
        }
        return selected;
    }

    estItems.forEach(function(item) {
        var chk = item.querySelector('.ve-est-check');
        var qty = item.querySelector('.ve-est-qty');
        if (chk) chk.addEventListener('change', updateChecklistSummary);
        if (qty) {
            qty.addEventListener('click', function(e) { e.stopPropagation(); });
            qty.addEventListener('input', function() {
                if (chk && !chk.checked) chk.checked = true;
                updateChecklistSummary();
            });
        }
    });

    if (applyBtn) {
        applyBtn.addEventListener('click', function() {
            var selected = updateChecklistSummary() || [];
            if (selected.length === 0) {
                var isNe = window.RelianceI18n && window.RelianceI18n.getLang() === 'ne';
                alert(isNe ? 'कृपया पहिला कम्तीमा एक सामग्री छान्नुहोस्।' : 'Please tick at least one item to add to your quote.');
                return;
            }
            var org = orgEl ? orgEl.value : 'Organization';
            var lines = [
                'Custom Quotation Request',
                'Organization Type: ' + org,
                'Required Items:'
            ];
            selected.forEach(function(s) { lines.push('- ' + s); });
            lines.push('');
            lines.push('Additional notes / location / preferred brands: ');

            if (subjectEl) {
                subjectEl.value = 'Hardware & Laptop Bulk Procurement';
            }
            if (messageEl) {
                messageEl.value = lines.join('\n');
            }
            scrollToForm();
        });
    }

    window.addEventListener('reliance:langchange', updateChecklistSummary);
})();

// WhatsApp Pre-filled Message Automation (bilingual & page-aware)
(function() {
    var WA_NUMBER = '9779851185782';

    function getPageLabel() {
        var p = (window.location.pathname || '').toLowerCase();
        if (p.indexOf('quote') !== -1) return 'कोटेशन पृष्ठ';
        if (p.indexOf('services') !== -1) return 'सेवाहरू पृष्ठ';
        if (p.indexOf('solutions') !== -1) return 'समाधानहरू पृष्ठ';
        if (p.indexOf('about') !== -1) return 'हाम्रो बारेमा पृष्ठ';
        if (p.indexOf('contact') !== -1) return 'सम्पर्क पृष्ठ';
        return 'वेबसाइट';
    }

    function buildWhatsAppUrl() {
        var page = getPageLabel();
        var msg = 'नमस्ते रिलायन्स इन्फोटेक प्रा. लि., म तपाईंको ' + page + ' बाट सम्पर्क गर्दैछु। मलाई आईटी सामग्री / स्मार्टबोर्ड / सेवाको बारेमा जानकारी र कोटेशन चाहिएको छ।';
        return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
    }

    function updateWhatsAppLinks() {
        var url = buildWhatsAppUrl();
        document.querySelectorAll('a[href*="wa.me/"]').forEach(function(a) {
            if (a.classList.contains('no-wa-auto')) return;
            a.setAttribute('href', url);
        });
    }

    document.addEventListener('DOMContentLoaded', updateWhatsAppLinks);
    window.addEventListener('reliance:langchange', updateWhatsAppLinks);
    updateWhatsAppLinks();
})();
