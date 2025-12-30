# Changelog

All notable changes to LinkedIn AI Commenter will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-28

### Added
- AI-powered LinkedIn comment generation with Mistral AI
- Three comment types: short, engaging, and expert
- Comprehensive user profile customization:
  - Identity and job description
  - Expertise level (beginner, intermediate, expert)
  - LinkedIn goals (visibility, authority, networking, leads)
  - Tone selection (neutral, professional, direct, pedagogical, sarcastic)
  - Formality (tu/vous for French, casual/formal for English)
  - Emoji usage control
  - Words to avoid and favorite expressions
- Bilingual support (French and English) for both UI and generated comments
- Chrome Extension (Manifest V3) with service worker
- Privacy-focused design:
  - All data stored locally via chrome.storage
  - No data collection or tracking
  - GDPR-compliant data export and deletion
- Internationalization using Chrome's native i18n system
- Comprehensive test coverage:
  - Unit tests with Vitest
  - E2E tests with Playwright
  - Build validation tests
- Professional documentation in French and English

### Technical
- TypeScript for type safety
- React for UI components
- Vite for fast builds
- Tailwind CSS for styling
- ESLint for code quality
- Complete error handling with custom error types
