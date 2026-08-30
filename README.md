# Gmail Lead Tracker

A Chrome Extension (Manifest V3) that extracts lead data (Company Name, Date, Email Subject/Subline, Result, Status, Message ID) directly from open Gmail emails and saves it to Google Sheets via Google Apps Script.

## 🚀 Features

- **Automatic Extraction**: Extracts sender details and email subject line from open Gmail threads.
- **Smart Company Detection**: Automatically parses company domains while filtering common public webmail providers.
- **Duplicate Prevention**: Tracks saved message IDs locally and in Google Sheets to prevent duplicate entries.
- **Google Sheets Sync**: Integrates with Google Apps Script Web App for real-time lead logging.

## 📁 Repository Structure

- `manifest.json`: Extension Manifest V3 configuration.
- `content.js`: Content script injected into Gmail to scrape email metadata.
- `popup.html`, `popup.css`, `popup.js`: Popup interface and connection settings.
- `background.js`: Extension background service worker.
- `apps-script.js`: Apps Script code for your Google Sheet backend.
- `generate-icons.js`: Utility script to generate extension icon set.

## ⚙️ Setup & Installation

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** in the top right.
4. Click **Load unpacked** and select the extension folder.
5. Deploy the `apps-script.js` backend to your Google Sheet as a Web App and save the Web App URL in the extension settings.
