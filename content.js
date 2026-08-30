(function() {
  function getMessageIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search || (window.location.hash.includes('?') ? window.location.hash.split('?')[1] : ''));
    if (urlParams.has('messageId')) {
      return urlParams.get('messageId');
    }

    const hash = window.location.hash || '';
    if (hash) {
      const cleanHash = hash.split('?')[0];
      const hashParts = cleanHash.split('/');
      const lastPart = hashParts[hashParts.length - 1];
      if (lastPart && lastPart.length >= 8 && !lastPart.startsWith('#')) {
        return lastPart;
      }
    }

    const anyMatch = window.location.hash.match(/([a-zA-Z0-9_-]{16,})/);
    if (anyMatch) return anyMatch[1];

    return null;
  }

  function isGenericGmailTitle(text) {
    if (!text) return true;
    const lower = text.toLowerCase();
    const generic = ['inbox', 'gmail', 'sent', 'drafts', 'spam', 'trash', 'starred', 'snoozed', 'important', 'chats', 'all mail', 'search results'];
    return generic.some(g => lower === g || lower.startsWith(g + ' ('));
  }

  function getSubjectFromTitle() {
    const title = document.title || '';
    if (!title) return '';

    const parts = title.split(' - ');
    if (parts.length >= 2) {
      const lastPart = parts[parts.length - 1].trim();
      if (lastPart.toLowerCase() === 'gmail') {
        parts.pop();
        if (parts.length >= 2 && parts[parts.length - 1].includes('@')) {
          parts.pop();
        }
        const subject = parts.join(' - ').replace(/\s+/g, ' ').trim();
        if (subject && !isGenericGmailTitle(subject)) {
          return subject;
        }
      }
    }
    return '';
  }

  function getEmailSubject() {
    const selectors = [
      'h1.hP',
      'h2.hP',
      'div[role="main"] h1',
      '.ha h1',
      'h1[data-thread-id]',
      '.nH.hY .nH h1',
      '.adP .adL h1',
      'span.bog',
      '[role="listitem"] h2',
    ];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      for (const el of elements) {
        const rawText = el.innerText || el.textContent || '';
        const text = rawText.replace(/\s+/g, ' ').trim();
        if (text && text.length > 1 && !isGenericGmailTitle(text)) {
          return text;
        }
      }
    }

    const titleSubject = getSubjectFromTitle();
    if (titleSubject) {
      return titleSubject;
    }

    return '';
  }

  function getSenderInfo() {
    const selectors = [
      'span.gD',
      'span[data-hovercard-id]',
      '.yW .bA4',
      '.yW .yP',
      '.yW .zF',
      'span[email]',
      'span[data-name]',
      '.go .gbE',
      '.adP .bA4',
    ];

    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el) {
        const name = el.getAttribute('name') || el.textContent.trim();
        const email = el.getAttribute('email') || el.getAttribute('data-hovercard-id') || '';
        if (email || name) {
          return { name, email };
        }
      }
    }

    const spans = document.querySelectorAll('span');
    for (const span of spans) {
      const email = span.getAttribute('email') || span.getAttribute('data-hovercard-id');
      if (email && email.includes('@')) {
        return {
          name: span.getAttribute('name') || span.textContent.trim(),
          email: email,
        };
      }
    }

    return { name: '', email: '' };
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_EMAIL_DATA') {
      const subject = getEmailSubject();
      const senderInfo = getSenderInfo();
      const messageId = getMessageIdFromUrl();

      sendResponse({
        subject: subject,
        senderName: senderInfo.name,
        senderEmail: senderInfo.email,
        messageId: messageId || '',
      });
    }
    return true;
  });
})();

