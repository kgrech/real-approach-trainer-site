(() => {
  const measurementId = 'G-89V558QYBQ';
  const preferenceKey = 'website-analytics';
  const settings = document.querySelector('#analytics-settings');
  const panel = document.createElement('section');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-label', 'Analytics cookies');
  panel.innerHTML = `
    <p>May we use Google Analytics cookies to see how visitors find this site and which app store links they use? <a href="/privacy/#website">Privacy details</a></p>
    <button type="button" class="button secondary" value="deny">Decline</button>
    <button type="button" class="button secondary" value="allow">Allow</button>`;
  document.body.append(panel);

  function enableAnalytics() {
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function readPreference() {
    try {
      return localStorage.getItem(preferenceKey);
    } catch {
      return null;
    }
  }

  let preference = readPreference();
  panel.hidden = Boolean(preference);
  if (preference === 'allow') enableAnalytics();

  settings.hidden = false;
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });

  panel.addEventListener('click', event => {
    if (event.target.tagName !== 'BUTTON') return;
    const choice = event.target.value;
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      // The current page can still honour the choice.
    }
    panel.hidden = true;
    if (choice === preference) return;
    preference = choice;
    if (choice === 'allow') {
      enableAnalytics();
    } else if (window.dataLayer) {
      window['ga-disable-' + measurementId] = true;
      for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
      }
      location.reload();
    }
  });

  // Apply changes from other tabs and pages restored from the back/forward cache.
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) location.reload();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && readPreference() !== preference) location.reload();
  });
})();
