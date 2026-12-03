---
name: api-visual-explanations
description: Motion graphics and interactive visualizer standards for client-server, HTTP methods, Express routing, middleware pipelines, and JWT authentication flows.
---

# API Visual Explanations Skill
- Animate the full lifecycle: `Client → Request (Method + URL + Body) → Middleware → Route → Controller → Response (Status Code + JSON)`.
- Use distinct color coding for HTTP methods (`GET` cyan, `POST` emerald, `PUT` amber, `PATCH` violet, `DELETE` rose).
- For middleware, show `next()` passing control vs early return (401/400) vs hanging when `next()` is forgotten.
- For JWT, animate Login → Hash Verify → Signed Token → `Authorization: Bearer <token>` → Middleware Verify → Protected Data.
