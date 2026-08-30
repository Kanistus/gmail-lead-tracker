chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_SETTINGS') {
    chrome.storage.local.get(['apps_script_url'], (data) => {
      sendResponse({ appsScriptUrl: data.apps_script_url || '' });
    });
    return true;
  }
});
