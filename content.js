// Content script - shows awareness notification on tracked sites
(async function() {
  // Don't run on extension pages or non-http pages
  if (!window.location.href.startsWith('http')) return;

  const hostname = window.location.hostname.replace('www.', '');

  try {
    const response = await fetch(chrome.runtime.getURL('data/sites.json'));
    const sites = await response.json();

    const siteData = findSiteData(hostname, sites);

    if (siteData) {
      showNotification(siteData);
    }
  } catch (error) {
    console.error('Surveil Me: Error loading data', error);
  }

  function findSiteData(hostname, sites) {
    if (sites[hostname]) return sites[hostname];

    for (const domain of Object.keys(sites)) {
      if (hostname.endsWith(domain) || hostname.endsWith('.' + domain)) {
        return sites[domain];
      }
    }
    return null;
  }

  function showNotification(data) {
    // Check if already dismissed this session
    const dismissKey = `surveil-me-dismissed-${hostname}`;
    if (sessionStorage.getItem(dismissKey)) return;

    // Create notification element
    const notification = document.createElement('div');
    notification.id = 'surveil-me-notification';
    notification.className = `surveil-me-notification surveil-me-${data.severity}`;

    const severityEmoji = {
      critical: '🚨',
      high: '⚠️',
      medium: '⚡',
      low: '📊'
    };

    // Pick a random PsyOp to highlight
    const randomPsyOp = data.psyOps[Math.floor(Math.random() * data.psyOps.length)];

    notification.innerHTML = `
      <div class="surveil-me-content">
        <div class="surveil-me-header">
          <span class="surveil-me-icon">${severityEmoji[data.severity] || '👁️'}</span>
          <span class="surveil-me-title">You're feeding ${data.owner.split('(')[0].trim()}</span>
          <button class="surveil-me-close" aria-label="Close">×</button>
        </div>
        <div class="surveil-me-body">
          <p class="surveil-me-psyop">🧠 <strong>PsyOp in use:</strong> ${randomPsyOp}</p>
          <p class="surveil-me-tip">Click the extension icon for the full breakdown.</p>
        </div>
      </div>
    `;

    document.body.appendChild(notification);

    // Close button
    notification.querySelector('.surveil-me-close').addEventListener('click', () => {
      notification.classList.add('surveil-me-hiding');
      setTimeout(() => {
        notification.remove();
        sessionStorage.setItem(dismissKey, 'true');
      }, 300);
    });

    // Auto-hide after 10 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.classList.add('surveil-me-hiding');
        setTimeout(() => notification.remove(), 300);
      }
    }, 10000);
  }
})();
