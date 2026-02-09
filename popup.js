// Get current tab and load site data
document.addEventListener('DOMContentLoaded', async () => {
  const loading = document.getElementById('loading');
  const noData = document.getElementById('no-data');
  const siteInfo = document.getElementById('site-info');

  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    const hostname = url.hostname.replace('www.', '');

    // Load site data
    const response = await fetch(chrome.runtime.getURL('data/sites.json'));
    const sites = await response.json();

    // Find matching site
    const siteData = findSiteData(hostname, sites);

    loading.classList.add('hidden');

    if (siteData) {
      displaySiteInfo(siteData);
      siteInfo.classList.remove('hidden');
    } else {
      noData.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Error loading data:', error);
    loading.classList.add('hidden');
    noData.classList.remove('hidden');
  }

  // Setup collapsible sections
  setupCollapsibles();
});

function findSiteData(hostname, sites) {
  // Direct match
  if (sites[hostname]) {
    return sites[hostname];
  }

  // Check if hostname ends with any tracked domain
  for (const domain of Object.keys(sites)) {
    if (hostname.endsWith(domain) || hostname.endsWith('.' + domain)) {
      return sites[domain];
    }
  }

  return null;
}

function displaySiteInfo(data) {
  // Severity banner
  const severityBanner = document.getElementById('severity-banner');
  const severityIcon = document.getElementById('severity-icon');
  const severityText = document.getElementById('severity-text');

  severityBanner.className = 'severity-banner ' + data.severity;

  const severityConfig = {
    critical: { icon: '🚨', text: 'CRITICAL SURVEILLANCE LEVEL' },
    high: { icon: '⚠️', text: 'HIGH SURVEILLANCE LEVEL' },
    medium: { icon: '⚡', text: 'MODERATE SURVEILLANCE' },
    low: { icon: '📊', text: 'LOWER SURVEILLANCE' }
  };

  const config = severityConfig[data.severity] || severityConfig.medium;
  severityIcon.textContent = config.icon;
  severityText.textContent = config.text;

  // Owner info
  document.getElementById('owner-name').textContent = data.owner;
  document.getElementById('net-worth').textContent = 'Net Worth: ' + data.netWorth;

  // Data collected
  const dataCollectedList = document.getElementById('data-collected');
  dataCollectedList.innerHTML = data.dataCollected
    .map(item => `<li>${item}</li>`)
    .join('');

  // Algorithm
  document.getElementById('algorithm').textContent = data.howAlgorithmWorks;

  // PsyOps
  const psyopsList = document.getElementById('psyops');
  psyopsList.innerHTML = data.psyOps
    .map(item => `<li>${item}</li>`)
    .join('');

  // What to check
  const checkList = document.getElementById('check');
  checkList.innerHTML = data.whatToCheck
    .map(item => `<li>${item}</li>`)
    .join('');

  // Alternatives
  const alternativesList = document.getElementById('alternatives');
  alternativesList.innerHTML = data.alternatives
    .map(item => `<li>${item}</li>`)
    .join('');
}

function setupCollapsibles() {
  document.querySelectorAll('.section-header').forEach(header => {
    header.addEventListener('click', () => {
      const section = header.parentElement;
      section.classList.toggle('collapsed');
    });
  });
}
