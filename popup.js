const $ = (sel) => document.querySelector(sel);

const UI = {
  settingsToggle: $('#settings-toggle'),
  settingsPanel: $('#settings-panel'),
  appsScriptUrl: $('#apps-script-url'),
  testConnectionBtn: $('#test-connection-btn'),
  saveSettingsBtn: $('#save-settings-btn'),
  loading: $('#loading'),
  statusBar: $('#status-bar'),
  statusIcon: $('#status-icon'),
  statusMessage: $('#status-message'),
  duplicateModal: $('#duplicate-modal'),
  dupCancel: $('#dup-cancel'),
  dupSaveAnyway: $('#dup-save-anyway'),
};

let currentEmailData = null;

function formatDate(date) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const d = date.getDate();
  const m = months[date.getMonth()];
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

function extractCompanyFromEmail(senderEmail) {
  if (!senderEmail) return '';
  const match = senderEmail.match(/@([^.]+)/);
  if (!match) return '';
  const domain = match[1].toLowerCase();
  
  const publicWebmail = ['gmail', 'yahoo', 'hotmail', 'outlook', 'icloud', 'aol', 'proton', 'protonmail', 'zoho', 'gmx', 'live', 'yandex', 'mail'];
  if (publicWebmail.includes(domain)) {
    return '';
  }

  return domain
    .replace(/^(mail|info|support|sales|contact|hello|team|hr|admin)/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function showStatus(message, type = 'info') {
  UI.statusBar.className = `status-bar ${type}`;
  UI.statusMessage.textContent = message;
  UI.statusIcon.textContent = type === 'success' ? '\u2713' : type === 'error' ? '\u2717' : '\u2139';
  UI.statusBar.classList.remove('hidden');
}

function hideStatus() {
  UI.statusBar.classList.add('hidden');
}

async function fetchEmailData() {
  return new Promise((resolve) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) { resolve(null); return; }
      chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_EMAIL_DATA' }, (response) => {
        if (chrome.runtime.lastError) { resolve(null); return; }
        resolve(response);
      });
    });
  });
}

function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['apps_script_url', 'saved_message_ids'], resolve);
  });
}

function markAsSaved(messageId) {
  return new Promise((resolve) => {
    chrome.storage.local.get(['saved_message_ids'], (data) => {
      const saved = data.saved_message_ids || [];
      if (messageId && !saved.includes(messageId)) saved.push(messageId);
      chrome.storage.local.set({ saved_message_ids: saved }, resolve);
    });
  });
}

function checkDuplicate(messageId, savedIds) {
  if (!messageId) return false;
  return savedIds.includes(messageId);
}

async function sendToAppsScript(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return { success: true };
}

async function executeSave(data) {
  UI.loading.classList.remove('hidden');
  hideStatus();

  try {
    const settings = await getSettings();
    const url = settings.apps_script_url;

    if (!url) {
      UI.loading.classList.add('hidden');
      showStatus('Please configure the Apps Script URL in settings.', 'info');
      UI.settingsPanel.classList.remove('hidden');
      UI.settingsToggle.classList.add('active');
      return;
    }

    if (data.messageId && checkDuplicate(data.messageId, settings.saved_message_ids || [])) {
      UI.loading.classList.add('hidden');
      UI.duplicateModal.classList.remove('hidden');
      return;
    }

    const payload = {
      action: 'save',
      companyName: data.companyName,
      date: data.todayDate,
      mailSubline: data.mailSubline,
      result: data.result,
      status: data.status,
      messageId: data.messageId || '',
    };

    await sendToAppsScript(url, payload);

    if (data.messageId) {
      await markAsSaved(data.messageId);
    }

    UI.loading.classList.add('hidden');
    showStatus('Saved to Google Tracker', 'success');
  } catch (err) {
    UI.loading.classList.add('hidden');
    showStatus('Unable to connect to Google Sheets.', 'error');
  }
}

async function initPopup() {
  hideStatus();
  UI.loading.classList.remove('hidden');

  const settings = await getSettings();

  if (!settings.apps_script_url) {
    UI.loading.classList.add('hidden');
    showStatus('Please configure the Apps Script URL in settings.', 'info');
    UI.settingsPanel.classList.remove('hidden');
    UI.settingsToggle.classList.add('active');
    return;
  }

  const emailData = await fetchEmailData();

  if (!emailData) {
    UI.loading.classList.add('hidden');
    showStatus('Please open Gmail first.', 'error');
    return;
  }

  if (!emailData.subject) {
    UI.loading.classList.add('hidden');
    showStatus('Please open an email before using the extension.', 'error');
    return;
  }

  currentEmailData = emailData;

  const company = extractCompanyFromEmail(emailData.senderEmail) ||
    (emailData.senderName ? emailData.senderName.split(' - ').pop().trim() : '');

  const data = {
    companyName: company,
    todayDate: formatDate(new Date()),
    mailSubline: emailData.subject,
    result: '',
    status: 'New',
    messageId: emailData.messageId || '',
  };

  await executeSave(data);
}

UI.settingsToggle.addEventListener('click', async () => {
  const isVisible = !UI.settingsPanel.classList.contains('hidden');
  UI.settingsPanel.classList.toggle('hidden');
  UI.settingsToggle.classList.toggle('active');

  if (!isVisible) {
    const settings = await getSettings();
    UI.appsScriptUrl.value = settings.apps_script_url || '';
  }
});

UI.testConnectionBtn.addEventListener('click', async () => {
  const url = UI.appsScriptUrl.value.trim();
  if (!url) {
    showStatus('Please enter the Google Apps Script Web App URL first.', 'error');
    return;
  }

  UI.testConnectionBtn.disabled = true;
  UI.testConnectionBtn.textContent = 'Testing...';
  hideStatus();

  try {
    await sendToAppsScript(url, { action: 'test' });
    showStatus('Connection successful', 'success');
  } catch (err) {
    showStatus('Connection failed. Check the URL.', 'error');
  } finally {
    UI.testConnectionBtn.disabled = false;
    UI.testConnectionBtn.textContent = 'TEST CONNECTION';
  }
});

UI.saveSettingsBtn.addEventListener('click', async () => {
  const url = UI.appsScriptUrl.value.trim();
  if (!url) {
    showStatus('Please enter the Google Apps Script Web App URL.', 'error');
    return;
  }

  UI.saveSettingsBtn.disabled = true;
  UI.saveSettingsBtn.textContent = 'Saving...';

  try {
    await new Promise((resolve, reject) => {
      chrome.storage.local.set({ apps_script_url: url }, () => {
        if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
        else resolve();
      });
    });

    showStatus('Settings saved successfully.', 'success');
    setTimeout(() => {
      UI.settingsPanel.classList.add('hidden');
      UI.settingsToggle.classList.remove('active');
      initPopup();
    }, 1000);
  } catch (err) {
    showStatus('Failed to save settings.', 'error');
  } finally {
    UI.saveSettingsBtn.disabled = false;
    UI.saveSettingsBtn.textContent = 'SAVE SETTINGS';
  }
});

UI.dupCancel.addEventListener('click', () => {
  UI.duplicateModal.classList.add('hidden');
  window.close();
});

UI.dupSaveAnyway.addEventListener('click', async () => {
  UI.duplicateModal.classList.add('hidden');
  if (currentEmailData) {
    const company = extractCompanyFromEmail(currentEmailData.senderEmail) ||
      (currentEmailData.senderName ? currentEmailData.senderName.split(' - ').pop().trim() : '');

    const data = {
      companyName: company,
      todayDate: formatDate(new Date()),
      mailSubline: currentEmailData.subject,
      result: '',
      status: 'New',
      messageId: currentEmailData.messageId || '',
    };
    await executeSave(data);
  }
});

document.addEventListener('DOMContentLoaded', initPopup);

