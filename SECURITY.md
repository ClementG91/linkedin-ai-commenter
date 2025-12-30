# Security Policy 🔒

## 🛡️ Reporting Vulnerabilities

If you discover a security vulnerability, **DO NOT** open a public issue. Please instead:

1. **Send an email to**: contact@edeveloppe.com (preferred method)
2. Or open a [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) on GitHub (if available)
3. Or open a private issue with the `security` label

We will respond within 48 hours and keep you informed of the resolution.

## 🔐 Security Best Practices

### For Contributors

- **Never** commit API keys or secrets
- Use environment variables for sensitive configurations
- Verify that `.gitignore` excludes sensitive files
- Immediately report any API key exposed by mistake

### For Users

- Never share your Mistral API key
- Use API keys with limited permissions
- Immediately revoke any compromised API key
- Keep your extension up to date

## 📋 Security Checklist

Before submitting a PR, verify:

- [ ] No API keys or secrets in code
- [ ] No API keys in Git commits
- [ ] Environment variables are in `.gitignore`
- [ ] Dependencies are up to date
- [ ] No known vulnerabilities in dependencies

## 🔍 Security Audit

We regularly perform:

- Dependency audit with `npm audit`
- Exposed secrets verification
- Code review for common vulnerabilities
- Extension security testing

## 📧 Contact

For any security questions or to report vulnerabilities, please:

- **Email** (preferred): contact@edeveloppe.com
- **GitHub** (alternative): Open a [Security Advisory](https://github.com/clementg91/linkedin-ai-commenter/security/advisories) on GitHub (if the repository is available)

We will respond within 48 hours and keep you informed of the resolution.

