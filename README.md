# LinkedIn AI Commenter 💬

[![License: AGPL-3.0](https://img.shields.io/badge/License-AGPL%203.0-blue.svg)](https://opensource.org/licenses/AGPL-3.0)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.2-61dafb)](https://reactjs.org/)
[![Tests](https://img.shields.io/badge/tests-146%20passing-brightgreen)](./TESTING.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

Chrome extension to generate relevant and personalized LinkedIn comments using Mistral AI.

## 🎯 Features

- **AI Generation**: 3 comment suggestions (short, engaging, expert)
- **Personalization**: Configure your tone, style, LinkedIn goals
- **Bilingual Support**: Full interface and comment generation in French and English
- **Language Selection**: Choose interface language (FR/EN) and comment language independently
- **Quick UX**: Usable in 5 seconds, directly in the feed
- **Privacy Respect**: Local data, no scraping, GDPR compliant
- **User Action**: Never automated, always on voluntary action

## 🏗️ Architecture

```
linkedin-ai-commenter/
├── public/
│   ├── manifest.json          # Extension Manifest V3 config
│   └── icons/                  # Extension icons (16, 32, 48, 128px)
├── _locales/                   # Chrome i18n translations
│   ├── fr/messages.json       # French translations
│   └── en/messages.json       # English translations
├── src/
│   ├── components/
│   │   ├── Popup.tsx          # Main popup interface (4 tabs)
│   │   ├── ProfileForm.tsx    # "My Style" form with auto-save
│   │   └── ErrorBoundary.tsx  # React error boundary
│   ├── services/
│   │   ├── mistral.ts         # Mistral AI API integration
│   │   └── storage.ts         # Chrome storage wrapper
│   ├── utils/
│   │   ├── linkedin-extractor.ts  # LinkedIn DOM extraction
│   │   └── errorHandler.ts   # Error handling utilities
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces & types
│   ├── styles/
│   │   ├── content.css        # Injected LinkedIn styles
│   │   └── popup.css          # Popup styles (Tailwind)
│   ├── content.ts             # Content script (injected in LinkedIn)
│   ├── background.ts          # Service worker (message handling)
│   └── popup.tsx              # Popup entry point
├── tests/                      # Unit tests (Vitest)
│   ├── *.test.ts              # Test files
│   └── components/            # Component tests
├── e2e/                        # End-to-end tests (Playwright)
│   ├── build-validation.spec.ts
│   └── functional.spec.ts
├── scripts/
│   └── build-extension.js     # Post-build script
└── dist/                       # Compiled extension (gitignored)
```

## 🔄 Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         LinkedIn Feed                            │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  LinkedIn Post                                          │    │
│  │  ┌─────────────────────────────────────────────────────┐│    │
│  │  │ Post content...                                    ││    │
│  │  └─────────────────────────────────────────────────────┘│    │
│  │  [👍 Like] [💬 Comment] [🔁 Repost]                     │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────┐               │    │
│  │  │ 💬 Generate comments                 │  ← Injected  │    │
│  │  └──────────────────────────────────────┘    button    │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ Click
┌─────────────────────────────────────────────────────────────────┐
│                      Content Script                              │
│  1. Extract post content (text, author, type)                  │
│  2. Send to Background Service Worker                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ chrome.runtime.sendMessage
┌─────────────────────────────────────────────────────────────────┐
│                   Background Service Worker                      │
│  1. Get user profile (chrome.storage)                          │
│  2. Get Mistral API key                                         │
│  3. Build personalized prompt                                    │
│  4. Call Mistral AI API                                          │
│  5. Parse response → 3 comments                                 │
│  6. Send back to Content Script                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼ Response
┌─────────────────────────────────────────────────────────────────┐
│                      Content Script                              │
│  Display panel with 3 comments                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │ ⚡ Short                                                 │    │
│  │ "Great insight! I've experienced exactly that."         │    │
│  │ [📋 Copy] [✏️ Edit]                                     │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ 💬 Engaging                                              │    │
│  │ "Interesting question! How did you..."                   │    │
│  │ [📋 Copy] [✏️ Edit]                                     │    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │ 🎯 Expert                                               │    │
│  │ "In my experience as a CTO, I've noticed that..."      │    │
│  │ [📋 Copy] [✏️ Edit]                                     │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## 🚀 Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Mistral AI account with API key

### Build

```bash
# Clone the project
git clone https://github.com/clementg91/linkedin-ai-commenter.git
cd linkedin-ai-commenter

# Install dependencies
npm install

# Build the extension
npm run build:extension
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle top right)
3. Click **Load unpacked**
4. Select the `dist/` folder

### Configuration

1. Click on the extension icon
2. **Interface Language**: Choose your interface language (🇫🇷 French / 🇬🇧 English) in the **Home** tab
3. Go to the **API** tab:
   - Enter your Mistral API key ([console.mistral.ai](https://console.mistral.ai))
   - Select your preferred AI model:
     - **Mistral Small 3.2** (recommended, open source, free)
     - **Mistral Medium 3.1** (better quality, Premier/paid)
     - **Mistral Large 3** (best quality, open source, free)
4. Go to **My Style** tab to personalize your preferences:
   - Your identity and job
   - Expertise level (Beginner / Intermediate / Expert)
   - LinkedIn goals (Visibility / Authority / Networking / Leads)
   - Writing tone (Neutral / Professional / Direct / Pedagogical / Lightly sarcastic)
   - Formality: 
     - For French: tu/vous (tutoiement/vouvoiement)
     - For English: Formal tone / Casual tone
   - **Comment language** (FR/EN) - independent from interface language
   - Emoji usage (Never / Light / Normal)
   - Words to avoid (comma-separated)
   - Favorite expressions (comma-separated)

## 🌍 Internationalization

The extension supports full bilingual operation:

- **Interface Language**: Choose between French (🇫🇷) and English (🇬🇧) in the Home tab
- **Comment Language**: Independently choose the language for generated comments in My Style tab
- **Dynamic Prompts**: AI prompts are generated in the selected comment language
- **Formality Handling**: 
  - French: Uses tu/vous (tutoiement/vouvoiement)
  - English: Uses formal/casual tone (no tu/vous distinction)

## 📝 Mistral Prompt Structure

The prompt is dynamically generated in French or English based on your comment language setting.

**Example (English):**
```
You are an expert in LinkedIn copywriting.

Here is the LinkedIn post:
"""
{{POST_CONTENT}}
"""
Author: {{AUTHOR}}
Title: {{AUTHOR_TITLE}}

Here is the profile of the person commenting:
- Job: {{USER_JOB}}
- Who I am: {{USER_DESCRIPTION}}
- LinkedIn goal: {{USER_GOAL}}
- Tone: {{USER_TONE}}

Style rules:
- Expertise level: {{EXPERTISE_LEVEL}}
- Use {{FORMALITY}} (formal/casual tone)
- {{EMOJI_RULE}}
- Words to absolutely avoid: {{WORDS_TO_AVOID}}
- Favorite expressions to naturally integrate: {{FAVORITE_EXPRESSIONS}}

Strict instructions:
- Provide exactly 3 different comments
- Comment 1: SHORT (1-2 sentences max, impactful)
- Comment 2: ENGAGING (ask a question or share an experience, 2-3 sentences)
- Comment 3: EXPERT (bring a unique perspective or insight, 2-3 sentences)
- Natural, human, non-robotic
- No hashtags
- No generic formulas like "Great post", "Thanks for sharing", "Excellent article"
- No excessive flattery
- Maximum 3 sentences per comment
- Strictly respect the defined tone and expertise level
- Each comment must add value

Response format (strict JSON):
{
  "comments": [
    {"type": "short", "text": "..."},
    {"type": "engaging", "text": "..."},
    {"type": "expert", "text": "..."}
  ]
}
```

## ✅ LinkedIn Best Practices

1. **Timing**: Comment within 2 hours of publication
2. **Value**: Always bring something (insight, question, experience)
3. **Authenticity**: No excessive flattery
4. **Engagement**: Ask open questions
5. **Length**: 2-4 sentences are enough
6. **Avoid**:
   - "Great post!"
   - Hashtags in comments
   - Generic copy-paste
   - Excessive self-promotion

## 🔒 Security & Compliance

- ✅ **No scraping**: Extraction only on user action
- ✅ **Local data**: Everything stored in `chrome.storage.sync`
- ✅ **GDPR**: Data export and deletion available
- ✅ **No automation**: Never automatic clicks or posts
- ✅ **LinkedIn TOS**: Respects terms of service

**Security contact**: For security vulnerabilities, please email **contact@edeveloppe.com** (preferred) or open a [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) on GitHub.

## 📚 Documentation

- **[Technical Documentation](docs/TECHNICAL.md)**: Complete technical architecture and implementation details ([Version française](docs/fr/TECHNICAL.md) 🇫🇷)
- **[Changelog](docs/CHANGELOG.md)**: List of all changes and improvements ([Version française](docs/fr/CHANGELOG.md) 🇫🇷)
- **[Prompt Examples](docs/PROMPTS.md)**: Mistral AI prompt examples and best practices ([Version française](docs/fr/PROMPTS.md) 🇫🇷)
- **[Privacy Policy](PRIVACY.md)**: How we collect, use, and protect your data ([Version française](PRIVACY.fr.md) 🇫🇷)
- **[Security Policy](SECURITY.md)**: How to report security vulnerabilities ([Version française](SECURITY.fr.md) 🇫🇷)
- **[Contributing Guide](CONTRIBUTING.md)**: How to contribute to the project ([Version française](CONTRIBUTING.fr.md) 🇫🇷)
- **[Testing Guide](TESTING.md)**: How to run and write tests for the project

**French versions** 🇫🇷 : [Documentation en français](README.fr.md#-documentation)

## 🔮 Future Evolution (non-MVP)

- [ ] **Boldness level choice**: Adjust how direct or diplomatic your comments are
- [ ] **Local comment history**: Save and manage your previously generated comments for reuse or reference
- [ ] **Image analysis**: Extract and analyze images from posts to provide better context-aware comments
- [ ] **Existing comments analysis**: Analyze existing comments on posts to avoid generating identical or similar comments. *Note: Technical challenges include complete comment extraction from LinkedIn's dynamic DOM and optimizing prompt size to avoid overload.*
- [ ] **Firefox support**: Extend compatibility to Firefox browser

## 📄 License

This project is licensed under **GNU Affero General Public License v3.0 (AGPL-3.0)** with commercial use restrictions.

### ⚠️ Important Restrictions

**Commercial use is strictly prohibited** without explicit authorization. This includes:
- Selling the software or derivative works
- Using the software to provide paid services
- Integrating the software into commercial products
- Monetizing the software in any way

### ✅ Allowed Uses

- Personal and non-commercial use
- Educational purposes
- Contributing to the open-source project
- Forking and modifying for personal use

### 📧 Commercial License

If you wish to use this software for commercial purposes, please open an issue on GitHub to discuss licensing options.

See the [LICENSE](LICENSE) file for complete details.

## 🛠️ Development

### Code Quality

The project maintains strict code quality standards:

- **ESLint**: 0 errors, 0 warnings required (`npm run lint`)
- **TypeScript**: Strict mode enabled, no `any` types allowed
- **Tests**: All tests must pass (`npm test`)
- **No eslint-disable**: Code must follow all rules without exceptions

### Available Scripts

```bash
npm run lint          # Check code quality (0 errors, 0 warnings)
npm run lint:fix      # Auto-fix linting issues
npm run build         # Compile TypeScript
npm run build:extension  # Build the extension
npm test              # Run tests
npm test:ui           # Run tests with UI
npm test:coverage     # Run tests with coverage
```

## 🤝 Contributing

Contributions are welcome! Please read the [Contributing Guide](CONTRIBUTING.md) for more information.

**🇫🇷 [Version française](README.fr.md)**

---

Made with ❤️ by [edeveloppe](https://github.com/clementg91) for serious creators and solopreneurs.
