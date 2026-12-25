# 🔒 Security Policy

## Reporting Security Vulnerabilities

**Please do NOT open public GitHub issues for security vulnerabilities.**

Instead, please report security vulnerabilities by emailing **ibrahimdvn@example.com** with:

- **Title**: Brief description of the vulnerability
- **Description**: Detailed explanation
- **Steps to Reproduce**: How to trigger the issue
- **Impact**: Severity and affected functionality
- **Fix**: Any suggested patches (if available)

We will acknowledge receipt within 48 hours and work on a fix immediately.

## Security Best Practices

When using Kuzey Teknik:

### Admin Panel
- Change default admin password immediately in production
- Use strong, unique passwords
- Enable HTTPS in production
- Restrict access to trusted networks
- Rotate credentials regularly

### Data Protection
- Database files should be backed up regularly
- Use environment variables for sensitive config
- Never commit `.env` files or secrets to git
- Sanitize user input (already implemented)
- Use prepared statements (already implemented)

### Deployment
- Run behind a reverse proxy (nginx/Apache)
- Enable rate limiting
- Use CORS appropriately
- Keep dependencies updated
- Monitor logs for suspicious activity

## Supported Versions

| Version | Status | Support Until |
|---------|--------|---------------|
| 1.0.x   | Active | Current       |

## Security Checklist

- ✅ Input validation on all API endpoints
- ✅ Parameterized SQL queries (SQLite)
- ✅ CORS protection
- ✅ Admin authentication required
- ✅ No sensitive data in version control
- ✅ Environment variable support

## Contact

Security concerns: **ibrahimdvn@example.com**
General questions: Open a discussion or issue

Thank you for helping keep Kuzey Teknik secure! 🙏
