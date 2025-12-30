# Privacy Policy 🔒

**Last Updated**: December 2024

## Introduction

LinkedIn AI Commenter ("we", "our", or "the extension") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and protect your information when you use our Chrome extension.

## Data Collection

### Data We Collect

The extension collects and stores the following data **locally on your device**:

1. **User Profile Data** (stored in `chrome.storage.sync`):
   - Your identity and job description
   - Expertise level
   - LinkedIn goals
   - Writing tone preferences
   - Formality preferences (tu/vous for French, formal/casual for English)
   - Comment language preference
   - Emoji usage preferences
   - Words to avoid
   - Favorite expressions
   - Interface language preference

2. **API Configuration** (stored in `chrome.storage.sync`):
   - Your Mistral AI API key (encrypted by Chrome)
   - Selected AI model preference

3. **Temporary Data** (not stored):
   - LinkedIn post content (extracted only when you click the "Generate comments" button)
   - Generated comments (displayed temporarily, not stored)

### Data We Do NOT Collect

- ❌ **No personal information** beyond what you explicitly configure
- ❌ **No browsing history** or LinkedIn activity data
- ❌ **No location data**
- ❌ **No device information**
- ❌ **No analytics or tracking data**
- ❌ **No usage statistics**
- ❌ **No cookies or tracking technologies**

## Data Storage

### Local Storage

All your data is stored **locally on your device** using Chrome's `chrome.storage.sync` API:

- **Location**: Your Chrome browser's sync storage (encrypted by Chrome)
- **Access**: Only accessible by the extension itself
- **Sync**: Data is synced across your Chrome devices if you have sync enabled
- **Retention**: Data persists until you delete it or uninstall the extension

### Third-Party Services

**Mistral AI API**:
- When you generate comments, the extension sends:
  - The LinkedIn post content you selected
  - Your configured profile preferences
  - Your Mistral API key (for authentication)
- This data is sent **directly from your browser** to Mistral AI's servers
- We do not intercept, store, or have access to this data
- Mistral AI's privacy policy applies to data sent to their service: [Mistral AI Privacy Policy](https://mistral.ai/legal/privacy-policy/)

## Data Usage

### How We Use Your Data

1. **Profile Data**: Used to personalize AI-generated comments according to your preferences
2. **API Key**: Used to authenticate requests to Mistral AI API
3. **Post Content**: Sent to Mistral AI API only when you explicitly click "Generate comments"

### Data Sharing

- ✅ **We do NOT share your data** with any third parties
- ✅ **We do NOT sell your data**
- ✅ **We do NOT use your data for advertising**
- ✅ **We do NOT have access to your data** - it's stored locally in your browser

The only data transmission occurs when:
- You click "Generate comments" → Post content and your profile preferences are sent to Mistral AI API
- This transmission happens **directly from your browser** to Mistral AI

## Data Security

### Security Measures

- **Encryption**: All data stored in `chrome.storage.sync` is encrypted by Chrome
- **Local Storage**: No data is stored on our servers
- **API Key Security**: Your Mistral API key is stored locally and encrypted by Chrome
- **No Backend**: The extension has no backend servers, reducing attack surface

### Your Responsibilities

- **Protect Your API Key**: Never share your Mistral API key
- **Keep Extension Updated**: Updates may include security improvements
- **Revoke Compromised Keys**: If your API key is compromised, revoke it immediately in Mistral AI console

## Your Rights (GDPR Compliance)

### Data Access

You can export all your stored data at any time:
1. Open the extension popup
2. Go to the **Data** tab
3. Click **Export Data**
4. A JSON file will be downloaded with all your data

### Data Deletion

You can delete all your data at any time:
1. Open the extension popup
2. Go to the **Data** tab
3. Click **Delete All Data**
4. All stored data will be permanently deleted

### Right to Withdraw Consent

You can stop using the extension at any time by:
- Uninstalling the extension (which deletes all local data)
- Or using the "Delete All Data" feature

## Children's Privacy

This extension is not intended for users under the age of 13. We do not knowingly collect data from children.

## Changes to This Privacy Policy

We may update this Privacy Policy from time to time. We will notify you of any changes by:
- Updating the "Last Updated" date at the top of this policy
- Posting a notice in the extension (if significant changes occur)

## Contact

For privacy-related questions or concerns, please contact:

**Email**: contact@edeveloppe.com

## Compliance

This extension complies with:
- ✅ **GDPR** (General Data Protection Regulation)
- ✅ **CCPA** (California Consumer Privacy Act) principles
- ✅ **Chrome Web Store Privacy Requirements**

---

**Note**: This extension operates entirely locally on your device. We do not operate any servers or collect any data beyond what is necessary for the extension to function.
