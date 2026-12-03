---
name: backend-teaching-design
description: Beginner-first backend teaching methodology using the 9-step Teaching Loop (Introduce, Analogy, Visual, Small Code, Explain, Task, Hint, Answer, Revision) for Node.js, Express, MongoDB, Mongoose, MySQL, and JWT.
---

# Backend Teaching Design Skill

## The 9-Step Teaching Loop
1. **Introduce:** Explain what we are learning in plain English.
2. **Relatable Analogy:** Connect to restaurant, toy shop, shopping website, school, or login system.
3. **Visual Demonstration:** Show animated request/response, data flow, or database state.
4. **Small Code Example:** Minimal, runnable snippet.
5. **Explain the Code:** Highlight key lines, why they are needed, what happens if removed, and exact output.
6. **Playful Practice Task:** Short challenge (fix a route, pick HTTP method, write a query).
7. **Hint:** One small nudge without giving away the answer.
8. **Answer & Explanation:** Show the solution and why it works.
9. **Quick Revision:** 3–5 bullet takeaways.

## Technical Accuracy Rules
- Clearly separate what original class notes state vs technically accurate explanations (e.g., HTTP methods do not determine security; HTTPS + auth + validation do; `npm init -y` vs `npm i init -y`; `sequelize` spelling; `npm` vs `npi`; MongoDB `_id` is immutable).
- Label any supplementary code (e.g., Multer upload, full Sequelize/JWT implementations) as *Supplementary Example*.
