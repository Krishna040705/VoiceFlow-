# VoiceFlow Authentication Setup Guide

This guide will help you set up the complete login/signup system using Google Sheets as the database.

## 📋 Prerequisites

- Google Account
- Basic knowledge of Google Sheets and Google Apps Script

---

## 🚀 Step-by-Step Setup

### Step 1: Create Google Spreadsheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new spreadsheet
3. Name it "VoiceFlow Users Database"
4. The script will automatically create a "Users" sheet with columns:
   - Name
   - Email
   - Password (hashed)
   - Created At
   - Last Login

### Step 2: Open Google Apps Script

1. In your Google Sheet, click **Extensions** → **Apps Script**
2. Delete any existing code in the editor
3. Copy the entire code from `google-apps-script.js` file
4. Paste it into the Apps Script editor
5. Click **Save** (💾 icon) and name the project "VoiceFlow Auth API"

### Step 3: Deploy as Web App

1. In Apps Script editor, click **Deploy** → **New deployment**
2. Click the **⚙️ gear icon** next to "Select type"
3. Choose **Web app**
4. Fill in the deployment settings:
   - **Description**: VoiceFlow Authentication API
   - **Execute as**: Me (your Google account)
   - **Who has access**: Anyone
5. Click **Deploy**
6. **IMPORTANT**: Copy the **Web app URL** - it looks like:
   ```
   https://script.google.com/macros/s/AKfycby.../exec
   ```
7. Click **Done**

### Step 4: Update Frontend Code

1. Open the file `auth.js` in your project
2. Find line 3:
   ```javascript
   const API_URL = 'YOUR_SCRIPT_URL';
   ```
3. Replace `'YOUR_SCRIPT_URL'` with the Web app URL you copied:
   ```javascript
   const API_URL = 'https://script.google.com/macros/s/AKfycby.../exec';
   ```
4. Save the file

### Step 5: Test the Authentication

1. Open your web app in a browser (run locally with a server)
2. Navigate to `auth.html`
3. Try creating a new account:
   - Enter full name
   - Enter email
   - Create password (minimum 6 characters)
   - Confirm password
   - Click "Create Account"
4. Check your Google Sheet - you should see the new user added!
5. Try logging in with the credentials you just created

---

## 📁 Files Overview

### Frontend Files (in your project)
- **`auth.html`** - Login/Signup page with forms
- **`auth.js`** - Frontend authentication logic
- **`session-check.js`** - Session management and protected pages
- **`style.css`** - Updated with auth styles (already included)

### Backend File (Google Apps Script)
- **`google-apps-script.js`** - Backend API code (deploy to Google Apps Script)

---

## 🔒 How Authentication Works

### Registration Flow:
1. User fills signup form → `auth.html`
2. Form submitted → `auth.js` validates and sends to Google Apps Script
3. Apps Script checks if email exists
4. If new, hashes password and saves to Google Sheet
5. Success response → redirects to login

### Login Flow:
1. User fills login form → `auth.html`
2. Form submitted → `auth.js` sends credentials to Google Apps Script
3. Apps Script finds user and verifies password hash
4. If valid, returns user data
5. Frontend stores session in localStorage/sessionStorage
6. Redirects to `index.html`

### Session Management:
1. `session-check.js` runs on every page load
2. Checks if user is logged in (localStorage/sessionStorage)
3. If not logged in → redirects to `auth.html`
4. If logged in → updates header with user info and logout button

---

## 🔐 Security Features

✅ Password hashing (simple hash - can be upgraded to stronger encryption)
✅ Email validation
✅ Password confirmation
✅ Minimum password length (6 characters)
✅ Session management (localStorage for "remember me", sessionStorage otherwise)
✅ Protected pages (automatic redirect to auth page)
✅ Duplicate email prevention

---

## 🎨 Features

✅ Beautiful login/signup forms with animations
✅ Toggle password visibility
✅ "Remember me" checkbox
✅ Form validation with error messages
✅ Success/error alerts
✅ Loading states during API calls
✅ User info displayed in header when logged in
✅ Logout functionality
✅ PWA compatible (works offline after first load)
✅ Responsive design

---

## 🌐 PWA Support

The authentication system is fully integrated with your PWA:
- `auth.html` is cached for offline access
- `auth.js` and `session-check.js` are cached
- User sessions persist across app installs
- Works on mobile home screen apps

---

## 🧪 Testing Locally

Run a local server (required for proper testing):

### Using Python:
```powershell
cd "d:\Text to Speech"
python -m http.server 8000
```

Then open: http://localhost:8000

### Using Node.js (if you have it):
```powershell
npx serve
```

---

## 📊 Google Sheet Structure

After first signup, your sheet will look like:

| Name | Email | Password | Created At | Last Login |
|------|-------|----------|------------|------------|
| John Doe | john@example.com | -1234567890 | 2025-10-21T10:30:00.000Z | 2025-10-21T10:35:00.000Z |

**Note**: Password column shows hashed values (numbers), not actual passwords.

---

## 🔄 Updating After Changes

If you modify the Google Apps Script:
1. Save the changes in Apps Script editor
2. Click **Deploy** → **Manage deployments**
3. Click the **✏️ edit icon** (pencil)
4. Select **New version** under "Version"
5. Click **Deploy**

The same URL will work - no need to update `auth.js` again!

---

## ⚠️ Important Notes

1. **Never commit your API_URL to public repositories** - keep it private
2. The simple hash function is for demonstration - for production, use stronger encryption
3. Google Sheets has rate limits - for high-traffic apps, consider a proper database
4. Anyone with the Web App URL can call your API - consider adding API key authentication for production

---

## 🎯 Next Steps

1. ✅ Set up Google Apps Script (follow steps above)
2. ✅ Update `auth.js` with your Web App URL
3. ✅ Test signup and login
4. ✅ Deploy your app
5. 🔐 (Optional) Upgrade password hashing for production
6. 🔐 (Optional) Add email verification
7. 🔐 (Optional) Add password reset functionality

---

## 🆘 Troubleshooting

### "Connection error" message:
- Check if you deployed the Apps Script as Web App
- Verify the API_URL in `auth.js` is correct
- Check browser console for detailed error messages

### "Email already registered":
- Check your Google Sheet - the email might already exist
- Try a different email or delete the row in the sheet

### Can't access after login:
- Check browser console for errors
- Verify `session-check.js` is loaded on the page
- Clear browser cache and cookies

### App redirects to auth.html immediately:
- Check if `session-check.js` is running
- Verify user data is in localStorage (check DevTools → Application → Local Storage)

---

## 📞 Support

For issues related to:
- **VoiceFlow App**: Contact keertikrishnasreenivas@gmail.com
- **Google Apps Script**: Check [Google Apps Script Documentation](https://developers.google.com/apps-script)

---

Made with ❤️ by Keerti Krishna Sreenivas S
