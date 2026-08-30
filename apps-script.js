const SPREADSHEET_ID = '1_XuIk1FI_N9f10KVQv3S7NvNwLvEE2IX6W93R8Rduew';
const SHEET_NAME = 'Sheet1';
const MESSAGE_ID_COLUMN = 6;

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === 'test') {
      return ContentService.createTextOutput(
        JSON.stringify({ success: true, message: 'Connection successful' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    if (data.action === 'save') {
      return handleSave(data);
    }

    return ContentService.createTextOutput(
      JSON.stringify({ success: false, message: 'Unknown action' })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, message: 'Unable to save lead' })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleSave(data) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.getSheets()[0];
  }

  if (data.messageId) {
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const messageIdRange = sheet.getRange(2, MESSAGE_ID_COLUMN, lastRow - 1, 1);
      const messageIds = messageIdRange.getValues();

      for (let i = 0; i < messageIds.length; i++) {
        if (messageIds[i][0] === data.messageId) {
          return ContentService.createTextOutput(
            JSON.stringify({ success: false, message: 'This email has already been saved.' })
          ).setMimeType(ContentService.MimeType.JSON);
        }
      }
    }
  }

  const row = [
    data.companyName || '',
    data.date || '',
    data.mailSubline || '',
    data.result || '',
    data.status || 'New',
    data.messageId || '',
  ];

  sheet.appendRow(row);

  return ContentService.createTextOutput(
    JSON.stringify({ success: true, message: 'Lead saved successfully' })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'active', message: 'Gmail Lead Tracker API is running' })
  ).setMimeType(ContentService.MimeType.JSON);
}
