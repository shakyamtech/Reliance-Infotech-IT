/**
 * Reliance Infotech Pvt. Ltd. — Live Theme Loader
 * Applies saved website color theme immediately to avoid flash of unstyled content.
 * Presets: 'warm-ivory' (default) | 'navy' | 'corporate-light' | 'royal-blue'
 */
(function () {
  'use strict';

  // Redirect legacy Firebase Hosting domains to primary custom domain (preserving path/query/hash)
  if (/(^|\.)reliance-infotech\.(web\.app|firebaseapp\.com)$/i.test(window.location.hostname)) {
    window.location.replace('https://relianceit.com.np' + window.location.pathname + window.location.search + window.location.hash);
    return;
  }

  var THEME_KEY = 'Reliance_Site_Theme';
  var CMS_KEY = 'RelianceCMS_Data';
  var VALID = ['navy', 'corporate-light', 'royal-blue', 'warm-ivory'];

  function sanitize(theme) {
    return VALID.indexOf(theme) !== -1 ? theme : 'warm-ivory';
  }

  function getStoredTheme() {
    try {
      var direct = localStorage.getItem(THEME_KEY);
      if (direct && VALID.indexOf(direct) !== -1) return direct;
      var cms = localStorage.getItem(CMS_KEY);
      if (cms) {
        var parsed = JSON.parse(cms);
        if (parsed && parsed.settings && parsed.settings.theme) {
          return sanitize(parsed.settings.theme);
        }
      }
    } catch (e) {}
    return 'warm-ivory';
  }

  function applyTheme(theme) {
    var t = sanitize(theme);
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    return t;
  }

  window.RelianceTheme = {
    get: getStoredTheme,
    apply: applyTheme,
    set: function (theme) {
      var applied = applyTheme(theme);
      try {
        var raw = localStorage.getItem(CMS_KEY);
        var data = raw ? JSON.parse(raw) : {};
        if (!data.settings) data.settings = {};
        data.settings.theme = applied;
        localStorage.setItem(CMS_KEY, JSON.stringify(data));
      } catch (e) {}
      return applied;
    },
    presets: VALID
  };

  // Apply immediately on parse
  applyTheme(getStoredTheme());
})();
