# Class 32: Backend Revision — MVC, `.env` Safety, `uniqueSlug` & Soft-Delete `destroy` (7-Dec-2026)

**LMS Location:** Milestone 07 | Module 13 (`class-7-dec-2026` — Backend Revision Session)  
**Duration:** 45:46

## Key Topics Covered
1. **Multer Orphan-File Cleanup & Pagination Recap:**
   - Multer middleware runs *before* the controller's database query. If a DB insert/validation fails after upload, clean up the orphan file with `fs.unlink`.
   - Reviewed `view` API pagination (`limit`, `skip`) and sorting differences (admin newest-first vs. website display `order`).
2. **Project & MVC Architecture:**
   - `server.js` entry point (`express`, `body-parser`, `cors`, `dotenv`, `express.json()`, `express.urlencoded()`, health-check `"Server is working"` route).
   - Modular `src/` folders: `config/` (`database.js`, `common_function.js`), `controllers/`, `routes/`, `middleware/` (each split into `admin`, `website`, `application`), and `models/`.
3. **`.env` & Public GitHub Best Practices:**
   - Never push `.env` secrets or live DB credentials to GitHub; share only key names or dummy DB URLs, and auto-seed a default demo admin on login if needed.
4. **`uniqueSlug` & `Material` Schema:**
   - `uniqueSlug(model, baseSlug)` using `slugify(..., { lower: true, strict: true })` (`strict` strips `@`, `!`, `>`, `=`) + `while` loop appending `-1`, `-2`.
   - Schema fields: `name` (required + custom `validate` with `findOne`, avoiding `unique: true` so soft-deleted docs don't block reuse), `slug`, `order` (default `1`), `status` (default `true`), `created_at`, `updated_at`, `deleted_at` (`null`).
5. **Controller Error Handling, Bulk `destroy` & Module Variations:**
   - Outer `try/catch` + inner `.then()/.catch()` formatting Mongoose validation errors; `_data` key avoids Axios `result.data.data` confusion.
   - Bulk soft-delete: `updateMany({ _id: { $in: req.body.id } }, { $set: { deleted_at: Date.now() } })`.
   - Module rules: `users` (no `create`), `orders` (`view`, `details`, `changeStatus` only), `contact inquiry` (no `create`/`update`).

## Code Examples
```js
// Unique slug with strict mode
const slugify = require("slugify");
async function uniqueSlug(model, baseSlug) {
  const clean = slugify(baseSlug, { lower: true, strict: true });
  let slug = clean, count = 0;
  while (await model.findOne({ slug })) {
    count++;
    slug = `${clean}-${count}`;
  }
  return slug;
}

// Bulk soft-delete with $in
await MaterialModel.updateMany(
  { _id: { $in: req.body.id } },
  { $set: { deleted_at: Date.now() } }
);
```

## Practice Task
- Revise your backend MVC folders/APIs and complete pending Admin Panel UI pages (such as Color pages) before frontend-backend integration starts.
