# 📨 Gmail Lead Tracker

A Chrome Extension (Manifest V3) that extracts lead data (Company Name, Date, Email Subject/Subline, Result, Status, Message ID) directly from open Gmail emails and automatically logs it to a Google Sheet via Google Apps Script.

---

## ✨ Features

- **Automated Extraction**: Scrapes sender details and email subject line directly from active Gmail threads.
- **Smart Company Parsing**: Automatically extracts company names from sender domains while filtering out common webmail providers (`gmail`, `yahoo`, `outlook`, etc.).
- **Duplicate Protection**: Stores saved message IDs locally and checks your Google Sheet to prevent duplicate entries.
- **Google Sheets Backend**: Lightweight integration using Google Apps Script Web App.

---

## 🛠️ Step-by-Step Setup Guide

Follow these instructions to set up your own Google Sheet backend and install the Chrome Extension.

### Step 1: Create your Google Sheet

1. Open [Google Sheets](https://sheets.new) to create a new blank spreadsheet.
2. Name your spreadsheet (e.g. `Google Tracker`).
3. Ensure the active tab name is `Sheet1`.
4. (Recommended) Add header labels in Row 1:
   - **Column A**: Company Name
   - **Column B**: Date
   - **Column C**: Mail Subline
   - **Column D**: Result
   - **Column E**: Status
   - **Column F**: Message ID

---

### Step 2: Set up the Google Apps Script Backend

1. In your Google Sheet, open the menu bar and click **Extensions** ➔ **Apps Script**.
2. Clear any default code in `Code.gs`.
3. Copy the entire contents of [`apps-script.js`](./apps-script.js) from this repository and paste it into the Apps Script editor.
4. **Link your Spreadsheet ID**:
   - Copy your Spreadsheet ID from your Google Sheet's URL in your browser:
     ```text
     https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID_HERE/edit
     ```
   - In line 1 of your Apps Script editor, replace the placeholder ID with your own Spreadsheet ID:
     ```javascript
     const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';
     ```
5. Click the 💾 **Save** icon (or press `Ctrl + S`).

---

### Step 3: Deploy as a Web App

1. In the top right of the Apps Script editor, click **Deploy** ➔ **New deployment**.
2. Click the ⚙️ gear icon next to **Select type** and select **Web app**.
3. Configure the deployment settings:
   - **Description**: `Gmail Lead Tracker API`
   - **Execute as**: `Me (your_email@gmail.com)`
   - **Who has access**: `Anyone` *(Required so the extension can post lead data)*
4. Click **Deploy**.
5. When prompted to grant permissions:
   - Click **Authorize access**.
   - Choose your Google account.
   - Click **Advanced** and then click **Go to Untitled project (unsafe)**.
   - Click **Allow**.
6. Copy the generated **Web App URL** (starts with `https://script.google.com/macros/s/.../exec`).

---

### Step 4: Install the Chrome Extension

1. Clone or download this repository to your local computer:
   ```bash
   git clone https://github.com/Kanistus/gmail-lead-tracker.git
   ```
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Toggle on **Developer mode** in the top-right corner.
4. Click **Load unpacked** in the top-left corner.
5. Select the `extension` folder containing `manifest.json`.

---

### Step 5: Connect Extension to your Google Sheet

1. Click the **Gmail Lead Tracker** extension icon in Chrome.
2. Click the ⚙️ **Settings** gear icon in the popup.
3. Paste your copied **Web App URL** into the input field.
4. Click **TEST CONNECTION** (you should see a green *"Connection successful"* notice).
5. Click **SAVE SETTINGS**.

---

## 🎯 How to Use

1. Open any email inside [Gmail](https://mail.google.com).
2. Click the **Gmail Lead Tracker** extension icon in your Chrome toolbar.
3. The extension will automatically parse the open email and post the lead data directly into your Google Sheet!

---

## 📂 Repository Structure

- `manifest.json`: Chrome Extension Manifest V3 configuration.
- `content.js`: Content script that parses Gmail DOM and URL metadata.
- `popup.html` / `popup.css` / `popup.js`: Popup interface and configuration logic.
- `background.js`: Extension background service worker.
- `apps-script.js`: Apps Script backend code for Google Sheets.
- `generate-icons.js`: Utility script to generate PNG icon assets.
