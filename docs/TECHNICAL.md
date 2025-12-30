# Technical Documentation

## Architecture Overview

LinkedIn AI Commenter is a Chrome extension built with TypeScript, React, and Vite. It uses Manifest V3 and integrates with Mistral AI API to generate personalized LinkedIn comments.

## Project Structure

```
linkedin-ai-commenter/
├── public/
│   ├── manifest.json          # Extension Manifest V3 configuration
│   └── icons/                  # Extension icons (16x16 to 128x128)
├── src/
│   ├── components/
│   │   ├── Popup.tsx          # Main popup interface (React)
│   │   └── ProfileForm.tsx    # User profile configuration form
│   ├── services/
│   │   ├── mistral.ts         # Mistral AI API integration
│   │   └── storage.ts         # Chrome storage abstraction
│   ├── utils/
│   │   ├── linkedin-extractor.ts  # LinkedIn DOM extraction utilities
│   │   └── i18n.ts            # Internationalization system
│   ├── types/
│   │   └── index.ts           # TypeScript type definitions
│   ├── styles/
│   │   ├── content.css        # Styles for injected LinkedIn UI
│   │   └── popup.css          # Popup styles (Tailwind CSS)
│   ├── content.ts             # Content script (runs on LinkedIn pages)
│   ├── background.ts          # Service worker (background script)
│   └── popup.tsx              # Popup entry point
├── scripts/
│   ├── build-extension.js     # Post-build script (inlines dependencies)
│   └── generate-icons.js     # Icon generation script
├── dist/                      # Compiled extension output
└── vite.config.ts            # Vite build configuration
```

## Build System

### Build Process

1. **TypeScript Compilation**: `tsc` compiles TypeScript to JavaScript
2. **Vite Bundling**: Vite bundles the code with tree-shaking and minification
3. **Post-Build Processing**: `build-extension.js`:
   - Inlines `i18n.js` and `storage.js` into `content.js`
   - Exposes functions on `window` object to avoid minification conflicts
   - Replaces minified function names with global references
   - Copies manifest and assets to `dist/`

### Content Script Inlining

The content script (`content.js`) cannot use ES6 imports directly. The build process:

1. Bundles `i18n.ts` and `storage.ts` separately
2. Wraps them in IIFEs (Immediately Invoked Function Expressions)
3. Exposes functions on `window` with prefixed names:
   - `window._i18n_setLang`, `window._i18n_t`, `window._i18n_translate`
   - `window._storage_getUserProfile`
4. Inlines the code into `content.js`
5. Replaces minified function calls with global references

### Minification Handling

Vite minifies code, which can cause variable name conflicts. The build script:

- Detects minified function names (e.g., `t()` for `translate()`)
- Replaces them with direct `window` references
- Handles special cases:
  - `getUserProfile()` minified to `M()` → `window._storage_getUserProfile()`
  - `setLanguage()` minified to `y()` → `window._i18n_setLang()`
  - `translate()` minified to `k()` → `window._i18n_translate()`

## Internationalization (i18n)

### System Overview

The extension supports bilingual interface (French/English) and bilingual comment generation.

### Files

- **`src/utils/i18n.ts`**: Core i18n system
  - `setLanguage(lang)`: Set active language
  - `t()`: Get translations object
  - `translate(key, params)`: Translate with parameters

### Language Configuration

Users can configure:
- **UI Language** (`uiLanguage`): Interface language (FR/EN) - set in Home tab
- **Comment Language** (`language`): Language for generated comments (FR/EN) - set in My Style tab

### Translation Keys

Translations are organized in nested objects:
```typescript
{
  common: { save, cancel, close, ... },
  profile: { title, identity, job, ... },
  popup: { home, profile, api, ... },
  content: { generateButton, loading, error, ... }
}
```

### Usage in Code

```typescript
// In TypeScript/React
import { t, translate } from './utils/i18n';
const text = t().content.generateButton;
const error = translate('content.errorGeneric', { error: 'message' });

// In content script (after build)
const text = window._i18n_t().content.generateButton;
const error = window._i18n_translate('content.errorGeneric', { error: 'message' });
```

## Content Script

### Injection

The content script is injected on LinkedIn pages:
- Feed: `https://www.linkedin.com/feed*`
- Profile: `https://www.linkedin.com/in/*`
- Post: `https://www.linkedin.com/posts/*`

### Key Functions

- **`init()`**: Initializes the extension on page load
- **`injectButtonInPost()`**: Injects "Generate comments" button into posts
- **`handleGenerateClick()`**: Handles button click, extracts post, generates comments
- **`generateComments()`**: Communicates with background script to generate comments
- **`displayComments()`**: Displays generated comments in a panel
- **`displayError()`**: Shows error messages

### DOM Extraction

The `linkedin-extractor.ts` module extracts:
- Post content (text)
- Author name and title
- Post type (question, announcement, debate, advice, story, other)
- Post ID (from data-urn attribute)

### Panel Positioning

The suggestions panel:
- Uses `position: absolute` relative to button container
- Falls back to `position: fixed` if container not found
- Has maximum z-index (`2147483647`) to stay on top
- Uses `isolation: isolate` for stacking context

## Background Service Worker

### Responsibilities

1. **Message Handling**: Listens for `GENERATE_COMMENTS` messages
2. **Profile Retrieval**: Gets user profile from `chrome.storage.sync`
3. **API Key Management**: Retrieves and validates Mistral API key
4. **Prompt Building**: Constructs personalized prompts based on:
   - Post content and metadata
   - User profile (identity, job, expertise, goals, tone, formality)
   - Language preference (FR/EN)
5. **API Calls**: Makes requests to Mistral AI API
6. **Response Parsing**: Parses JSON response and validates structure

### Prompt Generation

Prompts are dynamically generated in French or English based on `profile.language`:

- **French**: Uses vouvoiement/tutoiement based on `formality`
- **English**: Uses formal/casual tone (no tu/vous distinction)

## Storage System

### Data Structure

```typescript
interface UserProfile {
  identity: string;
  job: string;
  expertise: 'beginner' | 'intermediate' | 'expert';
  goal: 'visibility' | 'authority' | 'networking' | 'leads';
  tone: 'neutral' | 'professional' | 'direct' | 'pedagogical' | 'sarcastic';
  formality: 'tu' | 'vous';
  emojiUsage: 'never' | 'light' | 'normal';
  wordsToAvoid: string[];
  favoriteExpressions: string[];
  language: 'fr' | 'en';      // Comment language
  uiLanguage: 'fr' | 'en';    // Interface language
}
```

### Storage Keys

- `userProfile`: User profile data
- `mistralApiKey`: Mistral API key
- `mistralModel`: Selected AI model

### Storage Abstraction

`storage.ts` provides a unified interface:
- Uses `chrome.storage.sync` in production
- Falls back to `localStorage` for development
- All operations are async and return Promises

## Styling

### Content Styles (`content.css`)

Styles for elements injected into LinkedIn:
- Button styles (matches LinkedIn design)
- Panel styles (suggestions display)
- Comment cards
- Loading states
- Error states

Key features:
- Maximum z-index for panel visibility
- LinkedIn-compatible color scheme
- Responsive design
- Smooth animations

### Popup Styles (`popup.css`)

Tailwind CSS for the extension popup:
- Modern, clean interface
- Responsive layout
- Accessible components

## Error Handling

### Content Script Errors

- Extension context validation
- Button element validation
- Post extraction errors
- API communication errors
- Fallback error messages with i18n

### Background Script Errors

- API key validation
- Model validation
- API request errors (401, 404, 429, etc.)
- JSON parsing errors
- Detailed error messages sent back to content script

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
npm install
```

### Build

```bash
# Full build (icons + TypeScript + Vite + post-processing)
npm run build:extension

# TypeScript compilation only
npm run build

# Generate icons
npm run generate:icons
```

### Development Mode

```bash
npm run dev
```

## Known Issues & Solutions

### Issue: "Cannot use import statement outside a module"

**Solution**: Content scripts are configured as ES6 modules in `manifest.json`, and dependencies are inlined during build.

### Issue: "Identifier 'X' has already been declared"

**Solution**: Build script replaces minified function names with global `window` references to avoid conflicts.

### Issue: "Button is null" error

**Solution**: Enhanced event handling with fallback to `event.target` and DOM validation.

### Issue: Panel hidden behind LinkedIn elements

**Solution**: Maximum z-index (`2147483647`) and `isolation: isolate` for stacking context.

## Testing

### Manual Testing Checklist

1. **Extension Loading**
   - [ ] Extension loads without errors
   - [ ] Popup opens correctly
   - [ ] Content script injects on LinkedIn pages

2. **Language Selection**
   - [ ] Interface language changes immediately
   - [ ] Comment language affects generated comments
   - [ ] Both languages work independently

3. **Comment Generation**
   - [ ] Button appears on posts
   - [ ] Clicking button shows loading state
   - [ ] Comments are generated correctly
   - [ ] Comments match selected language
   - [ ] Copy and edit buttons work

4. **Error Handling**
   - [ ] Missing API key shows appropriate error
   - [ ] Invalid API key shows error
   - [ ] Network errors are handled gracefully

## Performance Considerations

- Content script uses `MutationObserver` for efficient DOM watching
- Debounced auto-save in profile form (800ms)
- Lazy loading of translations
- Minimal DOM queries with caching

## Security

- API keys stored locally in `chrome.storage.sync`
- No data sent to third-party servers (except Mistral API)
- No automated actions on LinkedIn
- User must manually copy/paste comments
- GDPR compliant (data export/deletion available)

**Security contact**: For security vulnerabilities, please email **contact@edeveloppe.com** (preferred) or open a [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) on GitHub.

## Browser Compatibility

- **Chrome**: ✅ Fully supported
- **Brave**: ✅ Fully supported (Chromium-based)
- **Edge**: ✅ Should work (Chromium-based)
- **Firefox**: ❌ Not yet supported (Manifest V3 differences)

## Future Improvements

- [ ] Firefox support
- [ ] Comment history
- [ ] Image analysis: Extract and analyze images from LinkedIn posts to provide better context-aware comments
- [ ] Existing comments analysis: Analyze existing comments on posts to avoid generating duplicate or similar comments. **Technical challenges:**
  - Complete extraction of all comments from LinkedIn's dynamic DOM (comments may load lazily or be hidden)
  - Optimizing prompt size to avoid token limit overload while including relevant context
  - Finding an efficient approach to summarize or filter comments without losing important context
  - Handling comment threads and nested replies
- [ ] A/B testing of comment styles
- [ ] Thread comment mode
- [ ] Rewrite existing comments
- [ ] More language support

