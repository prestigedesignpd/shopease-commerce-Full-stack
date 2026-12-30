# ShopEase — Security Guidelines

## 1. General
Apply defense in depth. Treat every browser request, uploaded file, external webhook and admin action as untrusted until validated.

## 2. Authentication
- Hash passwords with a modern password hashing function and appropriate work factor.
- Use secure, HTTP-only, SameSite cookies when compatible with the selected session architecture; enforce Secure in production.
- Define token/session expiry, rotation, logout and revocation behaviour.
- Protect password reset and verification tokens; make them single-use and time-limited.
- Rate-limit login, registration, password reset and verification endpoints.

## 3. Authorization
- Enforce permissions on the backend for every protected resource.
- Verify both role and resource ownership.
- Use least privilege for customer support, procurement, warehouse, logistics and admin roles.
- Require confirmation or additional checks for high-impact financial and operational actions.
- Record sensitive admin actions in audit logs.

## 4. Input and output
- Validate body, path and query values with schemas.
- Normalize email, phone and other identifiers.
- Prevent NoSQL injection by validating allowed query fields and never passing arbitrary client objects into MongoDB filters.
- Sanitize user-generated content before rendering where needed.
- Avoid returning password hashes, secrets, internal notes or unnecessary personal data.

## 5. Web and API controls
- Configure explicit CORS origins.
- Use Helmet and suitable security headers.
- Apply request size limits and rate limits.
- Use HTTPS in production.
- Configure cookie settings and CSRF protections appropriate to the authentication strategy.
- Avoid verbose production errors.

## 6. Payments
Follow `PAYMENT_FLOW.md`. Verify Paystack signatures, amount, currency, reference and transaction state. Make webhook processing idempotent. Never accept frontend payment status as authoritative.

## 7. Uploads
Validate file type, size and upload purpose. Prefer allowlists. Use generated object names. Do not trust filename extensions. Restrict access to private assets when required. Keep Cloudinary credentials server-side.

## 8. Secrets and operations
- Commit `.env.example`, never real `.env`.
- Rotate exposed credentials immediately.
- Use separate credentials for development, staging and production.
- Restrict database network access and privileges.
- Back up production data and test restoration.
- Avoid logging credentials, tokens, payment secrets or excessive personal data.

## 9. Incident readiness
Maintain dependency updates, access reviews, audit trails, backup procedures and a documented process for suspected account compromise, payment anomalies, data exposure or unauthorized admin activity.
