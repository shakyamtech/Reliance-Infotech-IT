/**
 * Reliance Infotech — Admin Portal Bilingual (EN | ने) Toggle
 * Translates UI chrome only (sidebar, headers, KPIs, buttons, table headings)
 * without mutating any saved Firestore CMS input values.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'reliance_admin_lang';

  var DICT = {
    // Sidebar sections
    'MAIN NAVIGATION': 'मुख्य मेनु',
    'CONTENT MANAGEMENT': 'सामग्री व्यवस्थापन',
    'COMMUNICATIONS': 'सम्पर्क र सन्देश',
    'SYSTEM': 'प्रणाली',

    // Sidebar nav items
    'Dashboard Analytics': 'ड्यासबोर्ड विश्लेषण',
    'Clients & Dispatches': 'ग्राहक र आपूर्ति',
    'Homepage & Hero': 'गृहपृष्ठ र हिरो',
    'Services & Solutions': 'सेवा र समाधान',
    'Tech Insights & Blog': 'प्रविधि जानकारी र ब्लग',
    'Leadership Team': 'नेतृत्व टिम',
    'Client Reviews': 'ग्राहक समीक्षा',
    'Partner Logos': 'साझेदार लोगो',
    'Inquiries Inbox': 'सोधपुछ इनबक्स',
    'Site Settings & Backup': 'सेटिङ र ब्याकअप',

    // Profile menu
    'Profile Settings': 'प्रोफाइल सेटिङ',
    'Website Theme': 'वेबसाइट थिम',
    'About App': 'एपको बारेमा',
    'Help & Support': 'सहयोग र सपोर्ट',
    'Sign Out': 'लग आउट',

    // Dashboard KPI cards
    'TOTAL SALES UNITS': 'कुल बिक्री एकाइ',
    'CORPORATE CLIENTS': 'संस्थागत ग्राहक',
    'ONGOING IT PROJECTS': 'चालु आईटी परियोजना',
    'INQUIRIES & LEADS': 'सोधपुछ र लिडहरू',
    'Monthly Client Growth & Contract Renewals': 'मासिक ग्राहक वृद्धि र सम्झौता नवीकरण',
    'Project & Service Breakdown': 'परियोजना र सेवा विवरण',
    'Active Deployments': 'सक्रिय जडानहरू',
    'Recent Inquiries & Quotes': 'पछिल्ला सोधपुछ र कोटेशनहरू',

    // Clients & Dispatches cards / headers
    'Dispatched Hardware': 'पठाइएका हार्डवेयर',
    'Total Dispatch Value': 'कुल आपूर्ति मूल्य',
    'Active Deployments': 'सक्रिय जडानहरू',
    'Corporate Clients & Dispatched Hardware': 'संस्थागत ग्राहक र पठाइएका हार्डवेयर',
    'Add New Client & Order': 'नयाँ ग्राहक र अर्डर थप्नुहोस्',

    // Common action buttons
    'Add New Service': 'नयाँ सेवा थप्नुहोस्',
    'Add New Article': 'नयाँ लेख थप्नुहोस्',
    'Copy Subscribers (BCC)': 'सब्सक्राइबर कपी (BCC)',
    'Add Team Member': 'टिम सदस्य थप्नुहोस्',
    'Add Client Review': 'ग्राहक समीक्षा थप्नुहोस्',
    'Add Partner Logo': 'साझेदार लोगो थप्नुहोस्',
    'Save Office Details': 'कार्यालय विवरण सेभ गर्नुहोस्',
    'Save Cloud Config': 'क्लाउड कन्फिग सेभ गर्नुहोस्',
    'Push Local Data to Cloud': 'लोकल डेटा क्लाउडमा पठाउनुहोस्',
    'Download Full Backup': 'पूर्ण ब्याकअप डाउनलोड',
    'Email Backup Summary': 'ब्याकअप सारांश इमेल',
    'Restore from JSON': 'JSON बाट रिस्टोर',
    'Reset to Factory Defaults': 'फ्याक्ट्री डिफल्ट रिसेट',
    'Save Changes': 'परिवर्तन सेभ गर्नुहोस्',
    'Cancel': 'रद्द गर्नुहोस्',
    'Close': 'बन्द गर्नुहोस्',
    'Delete': 'मेटाउनुहोस्',

    // Section Headings
    'Hero Banner & Primary Content': 'हिरो ब्यानर र मुख्य सामग्री',
    'Manage IT Services & Supplies': 'आईटी सेवा र आपूर्ति व्यवस्थापन',
    'Technology Insights & Articles (Pages 1 & 2)': 'प्रविधि जानकारी र लेखहरू (पृष्ठ १ र २)',
    'Technical Leadership & Key Engineers': 'प्राविधिक नेतृत्व र मुख्य इन्जिनियरहरू',
    'Partner & Brand Logos': 'साझेदार र ब्रान्ड लोगोहरू',
    'Client Inquiries & Quote Requests': 'ग्राहक सोधपुछ र कोटेशन अनुरोधहरू',
    'Data Backup & Factory Reset': 'डेटा ब्याकअप र फ्याक्ट्री रिसेट',

    // Common Table Headers
    'Photo': 'फोटो',
    'Member Name': 'सदस्यको नाम',
    'Designation / Role': 'पद / भूमिका',
    'Sort Order': 'क्रम संख्या',
    'Actions': 'कार्य',
    'Thumbnail': 'तस्बिर',
    'Article Title & Author': 'लेखको शीर्षक र लेखक',
    'Category': 'श्रेणी',
    'Pagination Page': 'पृष्ठ नं.',
    'Date': 'मिति',
    'Status': 'अवस्था',
    'Client & Company': 'ग्राहक र संस्था',
    'Project Scope': 'परियोजना विवरण',
    'Contact & Address': 'सम्पर्क र ठेगाना',
    'Total Value (NPR)': 'कुल मूल्य (ने.रु.)'
  };

  var origMap = new WeakMap();

  function norm(s) {
    return String(s || '').replace(/\s+/g, ' ').trim();
  }

  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'ne' ? 'ne' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function setLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
  }

  function shouldSkip(node) {
    var p = node.parentElement;
    if (!p) return true;
    var tag = p.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') return true;
    if (p.closest('.adm-lang-toggle')) return true;
    if (p.closest('.adm-changelog-scroll')) return true;
    if (p.closest('#clientsTableBody, #inquiriesTableBody, #servicesTableBody, #insightsTableBody, #teamTableBody, #testimonialsTableBody, #logosGrid, #recentInquiriesList')) return true;
    return false;
  }

  function applyLang(lang) {
    document.documentElement.setAttribute('data-admin-lang', lang);
    var toggle = document.getElementById('admLangToggle');
    if (toggle) {
      toggle.setAttribute('data-lang', lang);
      toggle.querySelectorAll('.adm-lang-opt').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-lang') === lang);
      });
    }

    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var node;
    while ((node = walker.nextNode())) {
      if (shouldSkip(node)) continue;
      if (!origMap.has(node)) {
        var raw = node.nodeValue;
        var trimmed = norm(raw);
        if (!trimmed) continue;
        // Handle uppercase CSS labels via case-insensitive match too
        var matchKey = DICT[trimmed] ? trimmed : (DICT[trimmed.toUpperCase()] ? trimmed.toUpperCase() : null);
        if (!matchKey) continue;
        origMap.set(node, { raw: raw, key: matchKey });
      }
      var info = origMap.get(node);
      if (lang === 'ne') {
        var lead = (info.raw.match(/^\s*/) || [''])[0];
        var trail = (info.raw.match(/\s*$/) || [''])[0];
        node.nodeValue = lead + DICT[info.key] + trail;
      } else {
        node.nodeValue = info.raw;
      }
    }
  }

  window.AdminI18n = {
    getLang: getLang,
    toggle: function () {
      var next = getLang() === 'ne' ? 'en' : 'ne';
      setLang(next);
      applyLang(next);
    },
    set: function (lang) {
      lang = lang === 'ne' ? 'ne' : 'en';
      setLang(lang);
      applyLang(lang);
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getLang());
  });
})();
