# Backend Development Studio — Course Outline

**Subtitle:** Learn Node.js, Express, MongoDB, Mongoose and MySQL from the Ground Up.

This curriculum transforms all 17 core modules into a beginner-first, hands-on learning journey using the **9-Step Teaching Loop** (Introduce → Analogy → Visual → Small Code → Explain → Practice Task → Hint → Answer → Revision).

| Module | Title | Key Concepts | Playful Practice Exercise | Video Chapter |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Node.js & V8 Engine** | JavaScript outside the browser, V8 engine, `node index.js`, non-blocking basics | Fix a broken `console.log` script and run it via Node CLI | Scene 01: Node.js & V8 Engine |
| **02** | **Modules, NPM & Nodemon** | `require`, `module.exports`, `npm init -y`, `package.json`, `nodemon` | Fix `npm i init -y` to `npm init -y` and export a helper function | Scene 02: Modules, NPM & Nodemon |
| **03** | **HTTP Methods & REST Basics** | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, status codes, HTTPS/auth security truth | Pick the right HTTP method for 3 toy-shop actions | Scene 03: HTTP Methods & REST Basics |
| **04** | **Express.js Fundamentals** | `express()`, `app.get()`, `app.listen()`, `req`, `res.send()`, `res.json()` | Add a `/toys` GET route returning a JSON array | Scene 04: Express.js Fundamentals |
| **05** | **EJS Templating Engine** | `app.set('view engine', 'ejs')`, `res.render()`, `<%= %>`, `<% %>` | Render a toy's name and price inside an EJS template | Scene 05: EJS Templating Engine |
| **06** | **Middleware & Static Files** | `app.use()`, `express.json()`, `express.static()`, custom logger, `next()` | Add `next()` to a stuck logger middleware so the route responds | Scene 06: Middleware & Static Files |
| **07** | **MongoDB CLI Basics** | `mongosh`, `show dbs`, `use`, `db.createCollection()`, documents & collections | Write the `mongosh` command to switch to `toyshop` and list collections | Scene 07: MongoDB CLI Basics |
| **08** | **MongoDB CRUD Operations** | `insertOne`, `find`, `updateOne`, `$set`, `deleteOne`, immutable `_id` | Fix a broken `updateOne` query that tries to overwrite `_id` | Scene 08: MongoDB CRUD Operations |
| **09** | **Node + MongoDB + CORS** | `MongoClient`, `cors()`, connecting Express to MongoDB, async route handlers | Enable `cors()` middleware in an Express + MongoDB server | Scene 09: Node + MongoDB + CORS |
| **10** | **Mongoose & Schemas** | `mongoose.connect()`, `new mongoose.Schema()`, `mongoose.model()` | Define a `Toy` schema with `name` (String) and `price` (Number) | Scene 10: Mongoose & Schemas |
| **11** | **Mongoose Validation** | `required`, `min`, `max`, `enum`, `unique`, handling `ValidationError` | Add `required: true` and `min: 1` to a product price field | Scene 11: Mongoose Validation |
| **12** | **Mongoose Select & Queries** | `.find()`, `.select()`, `.sort()`, `.limit()`, `.skip()` | Chain `.select('name price -_id').limit(3)` on a query | Scene 12: Mongoose Select & Queries |
| **13** | **MongoDB Aggregation** | `aggregate()`, `$match`, `$group`, `$sum`, `$sort` pipeline stages | Complete a `$group` stage to count toys per category | Scene 13: MongoDB Aggregation |
| **14** | **Image Upload with Multer** | `multer`, `diskStorage`, `upload.single('image')`, `req.file` *(Supplementary Example)* | Configure `upload.single('photo')` on a `POST /upload` route | Scene 14: Image Upload with Multer |
| **15** | **MySQL & Sequelize ORM** | Relational tables, `sequelize`, `mysql2`, `sequelize.define()`, `sync()` *(Supplementary Example)* | Fix `sequalize` / `npi i mysql2` typos and define a `User` model | Scene 15: MySQL & Sequelize ORM |
| **16** | **JWT Authentication** | `jsonwebtoken`, `jwt.sign()`, `jwt.verify()`, `Authorization: Bearer` *(Supplementary Example)* | Verify a Bearer token inside an auth middleware | Scene 16: JWT Authentication |
| **17** | **Playful Shop Project** | Full-stack backend integration: Express + Mongoose + Validation + Auth | Wire up a protected `POST /api/toys` route with validation | Scene 17: Playful Shop Project |
