# ShopEase — Architecture Decision Record Log

Use this file to record material technical and product decisions. Add a dated entry for each decision. Do not silently overwrite a previous decision; record superseding decisions with rationale and impact.

## Decision template

### ADR-XXX — Short title
- **Date:** YYYY-MM-DD
- **Status:** Proposed / Accepted / Superseded
- **Context:** What problem or constraint requires a decision?
- **Decision:** What was selected?
- **Alternatives considered:** What other options were evaluated?
- **Consequences:** Benefits, trade-offs, migration needs and risks.
- **Owner/approval:** Who approved the decision?

## Initial project decisions

### ADR-001 — Separate frontend and backend applications
- **Status:** Accepted
- **Decision:** Keep React/Vite frontend and Express/TypeScript backend in separate `frontend/` and `backend/` directories.
- **Rationale:** Clear deployment, security and code ownership boundaries.

### ADR-002 — MongoDB with Mongoose
- **Status:** Accepted
- **Decision:** Use MongoDB and Mongoose for application persistence.
- **Rationale:** Fits the selected Node/TypeScript stack and flexible commerce/operations domain. Data integrity, indexes and transactions must still be designed carefully.

### ADR-003 — Paystack for NGN payments
- **Status:** Accepted
- **Decision:** Use Paystack for customer payment processing, with server-side initialization and verification.
- **Rationale:** Supports the initial Nigeria-focused payment requirement. Verify current provider requirements before implementation.

### ADR-004 — Manual logistics operations first
- **Status:** Accepted
- **Decision:** Build admin-managed supplier, warehouse, shipment and delivery workflows before assuming external logistics integrations.
- **Rationale:** The platform must remain operational without unverified third-party APIs.

### ADR-005 — Many-to-many shipment allocation
- **Status:** Accepted
- **Decision:** Represent shipment contents through allocation records connecting shipment quantities to customer order items.
- **Rationale:** Consolidated shipments can contain products from multiple orders, and an order can be split across shipments.
