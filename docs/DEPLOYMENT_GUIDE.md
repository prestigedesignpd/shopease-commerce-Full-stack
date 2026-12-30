# ShopEase — Deployment Guide

## 1. Environments
Maintain separate development, staging and production environments. Use separate database instances/credentials, Cloudinary configuration and Paystack keys where available.

## 2. Frontend deployment
Build the Vite app using the production build command. Configure the public API base URL for the target environment. Configure SPA fallback/rewrite rules so direct navigation to nested routes works. Only expose variables intended to be public; all `VITE_` values are visible to browser users.

## 3. Backend deployment
Deploy the compiled Node.js application. Configure environment variables through the hosting provider's secret manager. Expose only required ports and use HTTPS behind a trusted proxy where applicable. Configure graceful shutdown and health checks.

## 4. MongoDB
Use a managed, secured MongoDB deployment for production. Restrict network access, create least-privilege credentials, enable backups and define retention. Test restore procedures before launch.

## 5. Cloudinary and Paystack
Use production Cloudinary and Paystack credentials only in production secrets. Configure Paystack webhook URL and verify signatures. Confirm allowed upload formats, size limits and media access rules.

## 6. Operational readiness
Before launch:
- Confirm domain, DNS and TLS.
- Confirm frontend API URL and CORS allowlist.
- Confirm production secrets and rotation ownership.
- Confirm database backup and restore.
- Confirm Paystack live-mode verification and webhook processing.
- Confirm email delivery and sender authentication.
- Confirm logs, uptime/health monitoring and error alerting.
- Confirm admin accounts use strong credentials and least privilege.
- Test customer checkout, order tracking and a complete fulfilment workflow.
- Prepare rollback and incident contacts.

## 7. Post-deployment
Monitor API errors, payment reconciliation, webhook retries, database health, email delivery, Cloudinary usage, checkout conversion and fulfilment exceptions. Do not deploy untested schema or status-transition changes directly to production.
