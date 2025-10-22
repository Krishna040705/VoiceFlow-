function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    if (action === 'signup') {
      return handleSignup(data);
    } else if (action === 'login') {
      return handleLogin(data);
    }
    
    return createResponse(false, 'Invalid action');
  } catch (error) {
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

function doOptions(e) {
  return createCorsPreflightResponse_();
}

function handleSignup(data) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  
  if (!sheet) {
    const newSheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet('Users');
    newSheet.appendRow(['Name', 'Email', 'Password', 'Created At', 'Last Login']);
  }
  
  const userSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  const values = userSheet.getDataRange().getValues();
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][1].toLowerCase() === data.email.toLowerCase()) {
      return createResponse(false, 'Email already registered');
    }
  }
  
  const hashedPassword = simpleHash(data.password);
  const timestamp = new Date().toISOString();
  userSheet.appendRow([data.name, data.email, hashedPassword, timestamp, '']);
  
  return createResponse(true, 'Account created successfully', {
    name: data.name,
    email: data.email
  });
}

function handleLogin(data) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  if (!sheet) return createResponse(false, 'No users found');
  
  const values = sheet.getDataRange().getValues();
  const hashedPassword = simpleHash(data.password);
  
  for (let i = 1; i < values.length; i++) {
    if (values[i][1].toLowerCase() === data.email.toLowerCase()) {
      if (values[i][2] === hashedPassword) {
        sheet.getRange(i + 1, 5).setValue(new Date().toISOString());
        return createResponse(true, 'Login successful', {
          name: values[i][0],
          email: values[i][1]
        });
      } else {
        return createResponse(false, 'Invalid password');
      }
    }
  }
  
  return createResponse(false, 'Email not found');
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString();
}

function createResponse(success, message, data) {
  const response = { success, message, data: data || null };
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type')
    .setHeader('Vary', 'Origin');
}

function doGet(e) {
  return ContentService
    .createTextOutput('VoiceFlow Auth API is running')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type')
    .setHeader('Vary', 'Origin');
}

function createCorsPreflightResponse_() {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT)
    .setHeader('Access-Control-Allow-Origin', '*')
    .setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    .setHeader('Access-Control-Allow-Headers', 'Content-Type')
    .setHeader('Vary', 'Origin');
}
