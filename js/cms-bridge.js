/**
 * Reliance Infotech — CMS Frontend Bridge
 * Loads custom CMS edits from localStorage, syncs contact form leads,
 * and seamlessly updates public pages.
 */
(function() {
  'use strict';

  var STORAGE_KEY = 'RelianceCMS_Data';

  window.RelianceCMS = {
    // Get latest active dataset
    getData: function() {
      try {
        var local = localStorage.getItem(STORAGE_KEY);
        if (local) {
          var parsed = JSON.parse(local);
          return parsed;
        }
      } catch (e) {
        console.warn('Error reading RelianceCMS data from localStorage:', e);
      }
      return window.RelianceCMS_DefaultData || {};
    },

    // Save updated dataset (local + cloud)
    saveData: function(data, syncCloud) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        
        // Asynchronously sync entire CMS state to Firebase Cloud Firestore only when not disabled
        if (syncCloud !== false && window.RelianceFirebase && typeof window.RelianceFirebase.saveCMSData === 'function') {
          window.RelianceFirebase.saveCMSData(data).then(function(res) {
            if (res && res.success === false) {
              try {
                window.dispatchEvent(new CustomEvent('reliance-cms-sync-error', { detail: res }));
              } catch (evErr) {}
            }
          }).catch(function(e) {
            try {
              window.dispatchEvent(new CustomEvent('reliance-cms-sync-error', { detail: { error: e, errorMessage: (e && e.message) || String(e) } }));
            } catch (evErr) {}
          });
        }
        return true;
      } catch (e) {
        console.error('Error saving RelianceCMS data:', e);
        return false;
      }
    },

    // Record a new contact inquiry
    submitInquiry: function(inquiry) {
      var data = this.getData();
      if (!data.inquiries) data.inquiries = [];

      var now = new Date();
      var dateStr = now.getFullYear() + '-' +
        String(now.getMonth() + 1).padStart(2, '0') + '-' +
        String(now.getDate()).padStart(2, '0') + ' ' +
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      var newInq = {
        id: 'inq-' + Date.now(),
        name: inquiry.name || 'Anonymous',
        email: inquiry.email || '',
        phone: inquiry.phone || '',
        subject: inquiry.subject || 'General Inquiry',
        message: inquiry.message || '',
        date: dateStr,
        status: 'unread'
      };

      data.inquiries.unshift(newInq);
      if (data.analytics) {
        data.analytics.totalInquiries = (data.analytics.totalInquiries || 0) + 1;
        data.analytics.unreadInquiries = (data.analytics.unreadInquiries || 0) + 1;
      }
      this.saveData(data);

      // Asynchronously sync to Cloud Firebase if available
      if (window.RelianceFirebase && typeof window.RelianceFirebase.saveInquiry === 'function') {
        window.RelianceFirebase.saveInquiry(newInq).catch(function() {});
      }

      // Asynchronously deliver instant email alert via Web3Forms (to configured recipient / Outlook + Gmail)
      try {
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            access_key: '1c41c744-c10c-4980-974d-a19f8ed64139',
            from_name: 'Reliance Infotech Website',
            subject: 'New Website Inquiry: ' + newInq.subject + ' (' + newInq.name + ')',
            replyto: newInq.email || undefined,
            Name: newInq.name,
            Email: newInq.email || 'Not provided',
            Phone: newInq.phone || 'Not provided',
            'Service / Package': newInq.subject,
            Message: newInq.message || 'No additional message',
            Date: newInq.date,
            'Submitted From': window.location.href,
            'View in Admin Portal': 'https://relianceit.com.np/admin#inquiries'
          })
        }).catch(function() {});
      } catch (e) {}

      return newInq;
    },

    // Reset dataset to canonical defaults
    resetDefaults: function() {
      if (window.RelianceCMS_DefaultData) {
        this.saveData(window.RelianceCMS_DefaultData);
        return true;
      }
      return false;
    },

    // Hydrate public website pages with live CMS data
    renderPublicContent: function(data) {
      if (!data) data = this.getData();

      // 1. Update Contact / Settings Info across header, footer & contact cards
      if (data.settings) {
        var s = data.settings;
        if (s.theme && window.RelianceTheme && typeof window.RelianceTheme.apply === 'function') {
          window.RelianceTheme.apply(s.theme);
        }
        // Phone numbers
        if (s.phone1 || s.phone2) {
          var phoneStr = [s.phone1, s.phone2].filter(Boolean).join(' / ');
          document.querySelectorAll('.ve-phone-target, a[href^="tel:"]').forEach(function(el) {
            if (s.phone1 && el.getAttribute('href')?.startsWith('tel:')) {
              el.setAttribute('href', 'tel:' + s.phone1.replace(/[^0-9+]/g, ''));
            }
          });
        }
        // Official Email
        if (s.email) {
          document.querySelectorAll('.ve-email-target, a[href^="mailto:"]').forEach(function(el) {
            if (!el.classList.contains('no-cms')) {
              el.setAttribute('href', 'mailto:' + s.email);
              if (el.textContent.includes('@')) el.textContent = s.email;
            }
          });
        }
      }

      // 2. Update Hero Section on Homepage (only in English so Nepali translations stay intact)
      var currentLang = (window.RelianceI18n && typeof window.RelianceI18n.getLang === 'function')
        ? window.RelianceI18n.getLang()
        : 'en';
      if (currentLang === 'en' && data.hero && document.querySelector('.ve-hero-left, .ve-hero-title, .hero-area, .ve-hero')) {
        var hero = data.hero;
        var hTitle = document.querySelector('.ve-hero-left h1, .ve-hero-title h1, .hero-content h2, .ve-hero-heading');
        if (hTitle && hero.title) {
          hTitle.innerHTML = hero.title;
        }
        var hSubtitle = document.querySelector('.ve-hero-left > p, .ve-hero-sub, .hero-content p, .ve-hero-p');
        if (hSubtitle && hero.subtitle) {
          hSubtitle.textContent = hero.subtitle;
        }
      }

      // 3. Render Leadership Team dynamically from Firestore CMS (about.html)
      var teamRow = document.getElementById('dynamicTeamRow');
      if (teamRow && Array.isArray(data.team) && data.team.length > 0) {
        var esc = function(s) {
          return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        var resolveImg = function(src) {
          if (!src) return 'img/bg-img/team-sushil.jpg?v=2';
          var str = String(src).trim();
          if (/^(https?:|data:|\/)/i.test(str)) return str;
          if (str === 'img/bg-img/team-sushil.jpg') return 'img/bg-img/team-sushil.jpg?v=2';
          return str;
        };
        var sortedTeam = data.team.slice().sort(function(a, b) {
          return (Number(a.order) || 99) - (Number(b.order) || 99);
        });
        teamRow.innerHTML = sortedTeam.map(function(m) {
          var imgUrl = resolveImg(m.image).replace(/'/g, '%27');
          return '<div class="col-12 col-sm-6 col-lg-3">' +
            '<div class="ve-team-card">' +
              '<div class="ve-team-img bg-img" style="background-image:url(\'' + esc(imgUrl) + '\');"></div>' +
              '<div class="ve-team-info">' +
                '<h5>' + esc(m.name) + '</h5>' +
                '<span>' + esc(m.role) + '</span>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
      }

      // 4. Render Tech Insights & Blog dynamically from Firestore CMS (post.html & post-2.html)
      var insRow = document.getElementById('dynamicInsightsRow');
      if (insRow && Array.isArray(data.insights) && data.insights.length > 0) {
        var pageNum = Number(insRow.getAttribute('data-page')) || 1;
        var escI = function(s) {
          return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        var resolveInsImg = function(src) {
          if (!src) return 'img/bg-img/server-room.jpg';
          var str = String(src).trim();
          if (/^(https?:|data:|\/)/i.test(str)) return str;
          return str;
        };
        var pageItems = data.insights.filter(function(art) {
          return (Number(art.page) || 1) === pageNum;
        });
        if (pageItems.length > 0) {
          insRow.innerHTML = pageItems.map(function(art) {
            var imgUrl = resolveInsImg(art.image).replace(/'/g, '%27');
            return '<div class="col-12 col-md-6">' +
              '<div class="ve-insight-card">' +
                '<div class="ve-insight-img bg-img" style="background-image:url(\'' + escI(imgUrl) + '\');"></div>' +
                '<div class="ve-insight-body">' +
                  '<span class="ve-insight-cat">' + escI(art.category) + '</span>' +
                  '<h5><a href="single-post.html">' + escI(art.title) + '</a></h5>' +
                  '<p>' + escI(art.summary) + '</p>' +
                  '<div class="ve-insight-meta"><span><i class="fa fa-calendar"></i> ' + escI(art.date) + '</span><a href="single-post.html">Read More <i class="fa fa-arrow-right"></i></a></div>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('');
        } else {
          insRow.innerHTML = '<div class="col-12"><p style="text-align:center;color:#64748b;padding:40px 0;">No articles published on this page yet.</p></div>';
        }
      }

      // 5. Render Client Reviews marquee dynamically from Firestore CMS (index.html)
      var testiTrack = document.querySelector('.ve-testi-marquee-track');
      if (testiTrack && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
        var escT = function(s) {
          return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        var resolveTAvatar = function(t, idx) {
          var src = t && (t.avatar || t.image);
          if (src) {
            var str = String(src).trim();
            if (/^(https?:|data:|\/)/i.test(str)) return str;
            return str;
          }
          var name = String((t && t.name) || '').toLowerCase();
          if (name.indexOf('sunita') !== -1) return 'img/bg-img/client-sunita.jpg?v=2';
          if (name.indexOf('pooja') !== -1 || name.indexOf('puja') !== -1 || name.indexOf('rina') !== -1 || name.indexOf('sita') !== -1) return 'img/bg-img/client-pooja.jpg?v=2';
          if (name.indexOf('bikash') !== -1 || name.indexOf('prakash') !== -1) return 'img/bg-img/client-bikash.jpg?v=2';
          if (name.indexOf('suman') !== -1) return 'img/bg-img/client-suman.jpg?v=2';
          if (name.indexOf('anup') !== -1) return 'img/bg-img/client-anup.jpg?v=2';
          if (name.indexOf('rajesh') !== -1 || name.indexOf('ramesh') !== -1) return 'img/bg-img/client-ramesh.jpg?v=2';
          var pool = [
            'img/bg-img/client-ramesh.jpg?v=2',
            'img/bg-img/client-sunita.jpg?v=2',
            'img/bg-img/client-bikash.jpg?v=2',
            'img/bg-img/client-pooja.jpg?v=2',
            'img/bg-img/client-suman.jpg?v=2',
            'img/bg-img/client-anup.jpg?v=2'
          ];
          return pool[(idx || 0) % pool.length];
        };
        var buildCards = function(items) {
          return items.map(function(t, idx) {
            var stars = '&#9733;'.repeat(Math.max(1, Math.min(5, Number(t.stars || t.rating) || 5)));
            var avatar = resolveTAvatar(t, idx);
            return '<div class="ve-testi-card">' +
              '<span class="ve-testi-badge">' + escT(t.badge || t.category || 'Client Review') + '</span>' +
              '<div class="ve-testi-stars">' + stars + '</div>' +
              '<p>&ldquo;' + escT(t.comment || t.quote || t.text || t.review) + '&rdquo;</p>' +
              '<div class="ve-testi-author">' +
                '<div class="ve-testi-avatar"><img src="' + escT(avatar) + '" alt="' + escT(t.name) + '"></div>' +
                '<div><strong>' + escT(t.name) + '</strong><span>' + escT(t.role || t.company) + '</span></div>' +
              '</div>' +
            '</div>';
          }).join('');
        };
        // Duplicate once so infinite CSS marquee loops seamlessly
        var cardsHtml = buildCards(data.testimonials);
        testiTrack.innerHTML = cardsHtml + cardsHtml;
      }

      // 6. Render Partner Logos dynamically from Firestore CMS (index.html)
      var logosSlider = document.querySelector('.ve-clients-slider');
      if (logosSlider && Array.isArray(data.logos) && data.logos.length > 0 && window.jQuery && window.jQuery.fn && window.jQuery.fn.owlCarousel) {
        var escL = function(s) {
          return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        };
        var resolveLImg = function(src) {
          if (!src) return '';
          var str = String(src).trim();
          if (/^(https?:|data:|\/)/i.test(str)) return str;
          return str;
        };
        var validLogos = data.logos.filter(function(l) {
          var img = String((l && l.image) || '');
          return img && img.indexOf('img/bg-img/cisco') === -1 && img.indexOf('img/partners/') === -1;
        });
        if (validLogos.length > 0) {
          var $s = window.jQuery(logosSlider);
          if ($s.hasClass('owl-loaded')) {
            $s.trigger('destroy.owl.carousel');
          }
          logosSlider.innerHTML = validLogos.map(function(l) {
            return '<div class="ve-client-card" title="' + escL(l.name) + '">' +
              '<img src="' + escL(resolveLImg(l.image)) + '" alt="' + escL(l.name) + '" loading="lazy" decoding="async">' +
            '</div>';
          }).join('');
          $s.owlCarousel({
            loop: validLogos.length > 4,
            margin: 20,
            nav: false,
            dots: false,
            autoplay: true,
            autoplayTimeout: 2500,
            smartSpeed: 600,
            responsive: { 0: { items: 2 }, 576: { items: 3 }, 992: { items: 5 }, 1200: { items: 6 } }
          });
        }
      }
    }
  };

  // Auto-initialize if first time
  if (!localStorage.getItem(STORAGE_KEY) && window.RelianceCMS_DefaultData) {
    window.RelianceCMS.saveData(window.RelianceCMS_DefaultData);
  }

  // Sync latest CMS data from Cloud Firestore on page load
  if (window.RelianceFirebase && typeof window.RelianceFirebase.fetchCMSData === 'function') {
    window.RelianceFirebase.fetchCMSData().then(function(cloudData) {
      if (cloudData && cloudData.hero) {
        var local = window.RelianceCMS.getData();
        var merged = Object.assign({}, local, cloudData);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch(e) {}
        if (merged.settings && merged.settings.theme) {
          try { localStorage.setItem('Reliance_Site_Theme', merged.settings.theme); } catch(e) {}
          if (window.RelianceTheme && typeof window.RelianceTheme.apply === 'function') {
            window.RelianceTheme.apply(merged.settings.theme);
          } else {
            document.documentElement.setAttribute('data-theme', merged.settings.theme);
          }
        }
        window.RelianceCMS.renderPublicContent(merged);
      }
    }).catch(function() {});
  }

  // Hook into public contact forms & render dynamic content
  document.addEventListener('DOMContentLoaded', function() {
    window.RelianceCMS.renderPublicContent();

    var contactForms = document.querySelectorAll('form.ve-contact-form, form#contactForm, .ve-contact-form-wrap form');
    contactForms.forEach(function(form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var nameEl = form.querySelector('[name="name"], #name, #contactName, input[placeholder*="Name" i], input[type="text"]');
        var emailEl = form.querySelector('[name="email"], #email, #contactEmail, input[type="email"], input[placeholder*="email" i]');
        var phoneEl = form.querySelector('[name="phone"], #phone, #contactPhone, input[type="tel"], [name="number"], [name="mobile"], [name="contact"], input[placeholder*="phone" i], input[placeholder*="mobile" i], input[placeholder*="number" i]');
        var subjectEl = form.querySelector('[name="subject"], #contactSubject, #subject, select, input[name="topic"], input[placeholder*="Topic" i], input[placeholder*="Subject" i]');
        var messageEl = form.querySelector('[name="message"], #message, #contactMessage, textarea, input[name="comment"]');
        var boqEl = form.querySelector('[name="boq_link"], #contactBoqLink');
        var urgencyEl = form.querySelector('[name="urgency"]');
        var locRefEl = form.querySelector('[name="location_ref"]');
        var isTicket = form.getAttribute('data-form-type') === 'support_ticket';

        var name = (nameEl ? nameEl.value : '').trim();
        var email = (emailEl ? emailEl.value : '').trim();
        var phone = (phoneEl ? phoneEl.value : '').trim();
        var subject = '';
        if (subjectEl) {
          if (subjectEl.tagName === 'SELECT' && subjectEl.selectedIndex >= 0) {
            var selOpt = subjectEl.options[subjectEl.selectedIndex];
            subject = (selOpt && selOpt.value) ? selOpt.value : (selOpt ? selOpt.textContent : '');
          } else {
            subject = subjectEl.value || '';
          }
        }
        subject = subject.trim();
        var message = (messageEl ? messageEl.value : '').trim();
        var boqLink = (boqEl ? boqEl.value : '').trim();
        var urgency = (urgencyEl ? urgencyEl.value : '').trim();
        var locRef = (locRefEl ? locRefEl.value : '').trim();

        if (isTicket) {
          subject = '[SUPPORT TICKET] ' + (urgency ? urgency + ' — ' : '') + (subject || 'IT Repair');
          var ticketExtras = [];
          if (urgency) ticketExtras.push('Priority: ' + urgency);
          if (locRef) ticketExtras.push('Location / Serial: ' + locRef);
          if (ticketExtras.length) {
            message = ticketExtras.join('\n') + (message ? '\n\n' + message : '');
          }
        } else if (boqLink) {
          message = (message ? message + '\n\n' : '') + 'BOQ / Tender Document: ' + boqLink;
        }

        window.RelianceCMS.submitInquiry({
          name: name || 'Website Visitor',
          email: email,
          phone: phone,
          subject: subject || 'General IT Inquiry',
          message: message
        });

        // Show thank you message + 1-click WhatsApp forward button (always Nepali message)
        var isNepali = window.RelianceI18n && window.RelianceI18n.getLang() === 'ne';
        var waLines = [
          'नमस्ते रिलायन्स इन्फोटेक प्रा. लि.,',
          'नयाँ वेबसाइट सोधपुछ:',
          'नाम: ' + (name || 'Website Visitor'),
          phone ? 'फोन: ' + phone : '',
          email ? 'इमेल: ' + email : '',
          'सेवा/प्याकेज: ' + (subject || 'General IT Inquiry'),
          message ? '\n' + message : ''
        ].filter(Boolean).join('\n');
        var waHref = 'https://wa.me/9779851185782?text=' + encodeURIComponent(waLines);
        var waBtnLabel = isNepali ? 'WhatsApp मा सिधै पठाउनुहोस्' : 'Send This on WhatsApp';
        var successMsg = (isNepali
          ? '<i class="fa fa-check-circle"></i> धन्यवाद! तपाईंको सोधपुछ सेभ भयो।'
          : '<i class="fa fa-check-circle"></i> Thank you! Your inquiry has been recorded.')
          + '<div style="margin-top:12px;"><a class="no-wa-auto" href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;background:#25D366;color:#ffffff;padding:10px 20px;border-radius:6px;font-size:14px;font-weight:700;text-decoration:none;"><i class="fa fa-whatsapp" style="font-size:17px;"></i> ' + waBtnLabel + '</a></div>';
        var successNotice = form.querySelector('.ve-form-success');
        if (!successNotice) {
          successNotice = document.createElement('div');
          successNotice.className = 've-form-success';
          successNotice.style.cssText = 'background: rgba(212,160,23,0.12); color: #8a6506; border: 1px solid #d4a017; padding: 16px 20px; border-radius: 8px; margin-top: 15px; font-weight: 700; text-align: center;';
          form.appendChild(successNotice);
        }
        successNotice.innerHTML = successMsg;
        successNotice.style.display = 'block';

        // Premium Centered Confirmation Modal
        var oldModal = document.getElementById('veConfirmModal');
        if (oldModal) oldModal.remove();
        var modal = document.createElement('div');
        modal.id = 'veConfirmModal';
        modal.style.cssText = 'position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; padding:18px; background:rgba(13,27,42,0.62); backdrop-filter:blur(4px); opacity:0; transition:opacity 0.25s ease;';
        var mTitle = isNepali ? 'धन्यवाद! तपाईंको अनुरोध पठाइयो।' : 'Thank You! Request Received.';
        var mSub = isNepali
          ? 'हाम्रो टिमले तपाईंको विवरण प्राप्त गरेको छ र <strong>४ कार्य घण्टाभित्र</strong> सम्पर्क गर्नेछ।'
          : 'Our team has received your inquiry and will respond within <strong>4 business hours</strong>.';
        var mEmailNote = email
          ? (isNepali
              ? '<div style="margin-top:10px; font-size:13px; color:#475569; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 12px;"><i class="fa fa-envelope-o" style="color:#d4a017; margin-right:6px;"></i>हामी छिट्टै <strong>' + email.replace(/</g, '&lt;') + '</strong> मा जवाफ पठाउनेछौं।</div>'
              : '<div style="margin-top:10px; font-size:13px; color:#475569; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 12px;"><i class="fa fa-envelope-o" style="color:#d4a017; margin-right:6px;"></i>Our team will reply to <strong>' + email.replace(/</g, '&lt;') + '</strong> shortly.</div>')
          : '';
        var mDone = isNepali ? 'ठीक छ' : 'Done';
        modal.innerHTML =
          '<div style="background:#ffffff; color:#0f2942; max-width:440px; width:100%; border-radius:18px; padding:32px 26px 26px; text-align:center; box-shadow:0 24px 60px rgba(0,0,0,0.28); transform:translateY(14px) scale(0.97); transition:transform 0.28s cubic-bezier(0.16,1,0.3,1); position:relative;">' +
            '<button type="button" id="veCmCloseX" aria-label="Close" style="position:absolute; top:14px; right:14px; width:32px; height:32px; border-radius:50%; border:none; background:#f1f5f9; color:#475569; font-size:18px; line-height:1; cursor:pointer;">&times;</button>' +
            '<div style="width:64px; height:64px; margin:0 auto 16px; border-radius:50%; background:rgba(22,163,74,0.12); color:#16a34a; display:flex; align-items:center; justify-content:center; font-size:32px;"><i class="fa fa-check-circle"></i></div>' +
            '<h3 style="margin:0 0 10px; font-size:21px; font-weight:800; color:#0f2942; line-height:1.3;">' + mTitle + '</h3>' +
            '<p style="margin:0; font-size:14.5px; color:#334155; line-height:1.6;">' + mSub + '</p>' +
            mEmailNote +
            '<div style="display:flex; flex-direction:column; gap:10px; margin-top:22px;">' +
              '<a class="no-wa-auto" href="' + waHref + '" target="_blank" rel="noopener noreferrer" style="display:inline-flex; align-items:center; justify-content:center; gap:8px; background:#25D366; color:#ffffff; padding:12px 20px; border-radius:10px; font-size:14.5px; font-weight:700; text-decoration:none;"><i class="fa fa-whatsapp" style="font-size:18px;"></i> ' + waBtnLabel + '</a>' +
              '<button type="button" id="veCmDoneBtn" style="background:#0f2942; color:#ffffff; border:none; padding:11px 20px; border-radius:10px; font-size:14px; font-weight:700; cursor:pointer;">' + mDone + '</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(modal);
        requestAnimationFrame(function() {
          modal.style.opacity = '1';
          var inner = modal.firstElementChild;
          if (inner) inner.style.transform = 'translateY(0) scale(1)';
        });
        var closeModal = function() {
          modal.style.opacity = '0';
          setTimeout(function() { modal.remove(); }, 220);
          document.removeEventListener('keydown', onEsc);
        };
        var onEsc = function(ev) { if (ev.key === 'Escape') closeModal(); };
        modal.addEventListener('click', function(ev) { if (ev.target === modal) closeModal(); });
        document.getElementById('veCmCloseX').addEventListener('click', closeModal);
        document.getElementById('veCmDoneBtn').addEventListener('click', closeModal);
        document.addEventListener('keydown', onEsc);

        form.reset();
        setTimeout(function() {
          successNotice.style.display = 'none';
        }, 18000);
      });
    });

    // Newsletter Subscribe forms (.ve-nl-form) -> Firestore + info@relianceit.com.np
    var nlForms = document.querySelectorAll('form.ve-nl-form');
    nlForms.forEach(function(form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var emailEl = form.querySelector('input[type="email"]');
        var email = (emailEl ? emailEl.value : '').trim();
        if (!email || email.indexOf('@') === -1) return;

        window.RelianceCMS.submitInquiry({
          name: 'Newsletter Subscriber',
          email: email,
          phone: '',
          subject: 'Newsletter Subscription',
          message: 'Subscribed to Tech Updates newsletter from ' + window.location.pathname
        });

        var isNepali = window.RelianceI18n && window.RelianceI18n.getLang() === 'ne';
        var note = form.parentElement ? form.parentElement.querySelector('.ve-nl-success') : null;
        if (!note && form.parentElement) {
          note = document.createElement('div');
          note.className = 've-nl-success';
          note.style.cssText = 'margin-top:10px; font-size:13.5px; font-weight:700; color:#facc15; display:flex; align-items:center; gap:6px;';
          form.parentElement.appendChild(note);
        }
        if (note) {
          note.innerHTML = isNepali
            ? '<i class="fa fa-check-circle"></i> धन्यवाद! तपाईं सफलतापूर्वक सब्सक्राइब हुनुभयो।'
            : '<i class="fa fa-check-circle"></i> Thank you! You are subscribed to Tech Updates.';
          note.style.display = 'flex';
          setTimeout(function() { note.style.display = 'none'; }, 10000);
        }
        form.reset();
      });
    });
  });
})();
