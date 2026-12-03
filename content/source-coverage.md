# Source Coverage & Technical Corrections (`node(1).php`)

This document maps all topics (Topics 1–34 + JWT) from the original `node(1).php` class notes into the 17 structured modules of **Backend Development Studio**, and transparently documents every technical correction and supplementary addition.

## 1. Topic-to-Module Mapping

| Original Note Topic(s) | Mapped Module |
| :--- | :--- |
| Topics 1–2: Intro to Node.js, V8 Engine, Running JS on Server | **Module 01:** Node.js & V8 Engine |
| Topics 3–5: Modules (`require`/`exports`), NPM, `package.json`, Nodemon | **Module 02:** Modules, NPM & Nodemon |
| Topics 6–7: HTTP Methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), Status Codes | **Module 03:** HTTP Methods & REST Basics |
| Topics 8–10: Express.js Setup, Routing, `req`/`res` | **Module 04:** Express.js Fundamentals |
| Topics 11–12: EJS Template Engine, Dynamic Views | **Module 05:** EJS Templating Engine |
| Topics 13–14: Middleware (`app.use`, `express.json`, `express.static`, `next`) | **Module 06:** Middleware & Static Files |
| Topics 15–17: MongoDB Intro, `mongosh` CLI, Databases & Collections | **Module 07:** MongoDB CLI Basics |
| Topics 18–21: MongoDB CRUD (`insertOne`, `find`, `updateOne`, `deleteOne`) | **Module 08:** MongoDB CRUD Operations |
| Topics 22–23: Connecting Node + MongoDB Driver, CORS | **Module 09:** Node + MongoDB + CORS |
| Topics 24–25: Mongoose Intro, Schemas & Models | **Module 10:** Mongoose & Schemas |
| Topics 26–27: Mongoose Validation (`required`, `min`, `max`, `unique`) | **Module 11:** Mongoose Validation |
| Topics 28–29: Mongoose Queries (`select`, `sort`, `limit`, `skip`) | **Module 12:** Mongoose Select & Queries |
| Topics 30–31: MongoDB Aggregation Pipeline (`$match`, `$group`, `$sort`) | **Module 13:** MongoDB Aggregation |
| Topic 32: Image / File Upload with Multer | **Module 14:** Image Upload with Multer *(Supplementary Example)* |
| Topics 33–34: MySQL & Sequelize ORM | **Module 15:** MySQL & Sequelize ORM *(Supplementary Example)* |
| Bonus Topic: JWT Authentication | **Module 16:** JWT Authentication *(Supplementary Example)* |
| Capstone Integration | **Module 17:** Playful Shop Project |

---

## 2. Transparent Technical Corrections

| Original Class Note | Technical Correction | Explanation |
| :--- | :--- | :--- |
| `npm i init -y` | `npm init -y` | `npm i` is shorthand for `npm install`. Initializing a new `package.json` uses `npm init -y` (no `i`). |
| `sequalize` | `sequelize` | Corrected spelling of the official npm package `sequelize`. |
| `npi i mysql2` | `npm i mysql2` | Corrected `npi` typo to `npm`. |
| HTTP methods labeled as "secure" vs "insecure" (e.g., `POST` is secure, `GET` is not) | **HTTPS + Authentication + Input Validation** provide security, not the HTTP method name. | `GET` puts parameters in the URL (which can appear in browser history/logs), whereas `POST` puts them in the body. However, neither is encrypted without **HTTPS**, and neither prevents unauthorized access without **authentication** and **validation**. |
| Attempting `$set: { _id: ... }` in MongoDB `updateOne` | MongoDB `_id` is **immutable**. | Once a document is inserted, its `_id` field cannot be modified by `$set`. |

---

## 3. Supplementary Examples

To make the curriculum runnable and complete for beginners, the following topics are clearly labeled as **Supplementary Example** where full working code was expanded beyond brief class-note mentions:
- **Module 14:** Full Multer `diskStorage` and `upload.single('image')` Express route.
- **Module 15:** Full Sequelize + `mysql2` connection, model definition, and `sequelize.sync()`.
- **Module 16:** Full `jsonwebtoken` (`jwt.sign` & `jwt.verify`) login + protected middleware example.
