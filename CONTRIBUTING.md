# Contributing Guide 🤝

Thank you for your interest in contributing to LinkedIn AI Commenter! This document will guide you through the contribution process.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Process](#development-process)
- [Code Standards](#code-standards)
- [Testing](#testing)
- [Pull Requests](#pull-requests)

## 📜 Code of Conduct

- Be respectful and kind
- Accept constructive criticism
- Foster collaboration
- Respect different opinions and viewpoints

## 🚀 How to Contribute

### Report a Bug

1. Check that the bug hasn't already been reported in [Issues](https://github.com/clementg91/linkedin-ai-commenter/issues)
2. Create a new issue with:
   - A clear and descriptive title
   - A detailed description of the problem
   - Steps to reproduce the bug
   - Expected behavior vs actual behavior
   - Your environment (OS, Chrome version, etc.)

### Propose a Feature

1. Check that the feature hasn't already been proposed
2. Create an issue with:
   - A clear title
   - A detailed description of the feature
   - Use case and added value
   - Usage examples if possible

### Contribute Code

1. **Fork** the project
2. Create a **branch** for your feature (`git checkout -b feature/my-feature`)
3. **Commit** your changes (`git commit -m 'Add my feature'`)
4. **Push** to the branch (`git push origin feature/my-feature`)
5. Open a **Pull Request**

## 🛠️ Development Process

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Local Setup

```bash
# Clone your fork
git clone https://github.com/clementg91/linkedin-ai-commenter.git
cd linkedin-ai-commenter

# Install dependencies
npm install

# Create a branch for your work
git checkout -b feature/your-feature-name
```

### Development Workflow

1. **Create a branch** from `main`
   ```bash
   git checkout -b feature/feature-name
   ```

2. **Develop** your feature
   - Write clean and commented code
   - Follow code standards (see below)
   - Test locally

3. **Build, lint and test**
   ```bash
   npm run lint          # Check code quality
   npm run build         # Compile TypeScript
   npm run build:extension  # Build extension
   npm test              # Run tests
   ```

4. **Commit** your changes
   ```bash
   git add .
   git commit -m "Clear description of your changes"
   ```

5. **Push** to your fork
   ```bash
   git push origin feature/feature-name
   ```

6. **Open a Pull Request** on GitHub

## 📝 Code Standards

### TypeScript

- Use strict TypeScript (`"strict": true` in tsconfig.json)
- Define explicit types for all functions and variables
- **Never use `any`** - use `unknown` if type is truly unknown, then narrow it
- Use interfaces for complex objects
- Add return types to all functions

### React

- Use functional components with hooks
- Name components in PascalCase
- Use `useState` and `useEffect` appropriately
- Avoid unnecessary re-renders

### Naming

- **Variables**: camelCase (`userProfile`, `apiKey`)
- **Components**: PascalCase (`ProfileForm`, `ApiTab`)
- **Files**: kebab-case (`profile-form.tsx`, `api-tab.tsx`)
- **Constants**: UPPER_SNAKE_CASE (`STORAGE_KEYS`, `MISTRAL_API_URL`)

### Formatting

- Use 2 spaces for indentation
- Use single quotes for strings
- Add semicolons at the end of statements
- Follow ESLint configuration (run `npm run lint` to check)

### Comments

- Comment the "why", not the "how"
- Use JSDoc comments for public functions
- Keep comments up to date with code

### Code Example

```typescript
/**
 * Generates personalized LinkedIn comments
 * @param post - The LinkedIn post to comment on
 * @param profile - The user profile
 * @param apiKey - The Mistral API key
 * @param model - The AI model to use
 * @returns Promise with generated comments
 */
export async function generateComments(
  post: LinkedInPost,
  profile: UserProfile,
  apiKey: string,
  model: string = 'mistral-small-latest'
): Promise<GeneratedComment[]> {
  // Your code here
}
```

## ✅ Testing

Before submitting a PR, make sure:

- [ ] Code passes linting (`npm run lint`) - **0 errors, 0 warnings required**
- [ ] TypeScript compiles without errors (`npm run build`)
- [ ] All tests pass (`npm test`)
- [ ] Extension builds correctly (`npm run build:extension`)
- [ ] You've tested manually in Chrome
- [ ] You've checked for no regressions
- [ ] Code follows code standards
- [ ] No `eslint-disable` comments (unless absolutely necessary and documented)
- [ ] No `any` types (use proper TypeScript types)

## 🔀 Pull Requests

### Process

1. **Clear title**: Briefly describe what the PR does
2. **Description**: Explain changes and why
3. **Reference issues**: Use `Fixes #123` or `Closes #123`
4. **Screenshots**: If applicable, add screenshots
5. **Checklist**: Check PR checklist boxes

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Refactoring
- [ ] Documentation
- [ ] Other

## How to Test
1. Step 1
2. Step 2
3. ...

## Checklist
- [ ] My code follows project standards
- [ ] I've tested locally
- [ ] I've updated documentation if needed
- [ ] My changes don't generate warnings
```

### Review

- PRs will be reviewed by maintainers
- Comments must be addressed before merge
- Be open to improvement suggestions

## 📚 Resources

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev/)
- [Chrome Extensions API](https://developer.chrome.com/docs/extensions/)
- [Mistral AI Documentation](https://docs.mistral.ai/)

## ❓ Questions?

If you have questions, feel free to:
- Open an issue with the `question` tag
- Contact maintainers
- Consult project documentation

Thank you for contributing to LinkedIn AI Commenter! 🎉
