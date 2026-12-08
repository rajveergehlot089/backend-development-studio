# Class 33: `changeStatus` Pipeline, `upload.none()`, Image Update Guard & `Color` MVC Module (8-Dec-2026)

**LMS Location:** Milestone 07 | Module 13 (`class-8-dec-2026` — Backend Revision & Color Module)  
**Duration:** 45:25

## Key Topics Covered
1. **`detail` & Single-Query `changeStatus` APIs:**
   - `detail` uses `findOne({ _id, deleted_at: null })` instead of `findById` so soft-deleted records stay hidden.
   - `changeStatus` avoids N+1 `findOne` + `update` loops by toggling Boolean `status` in one `updateMany` aggregation pipeline:
     `[{ $set: { status: { $not: "$status" }, updated_at } }]` with `{ updatePipeline: true }`.
2. **`view` API Pagination, Sorting & Dynamic Filters:**
   - Dynamic `page`, `limit` (default `15`), `skip`, `.select(...)`, sorting (`_id: -1` for admin; `order: 1, _id: -1` for website), `$and` (`deleted_at: null`) + `$or` filters, case-insensitive regex (`'i'`) search, and `countDocuments()`.
3. **Multer `upload.none()` & Safe Image Updates (`if (req.file)`):**
   - `express.json()` and `express.urlencoded()` cannot parse `form-data`. Apply `upload.none()` on non-image routes so they accept JSON, URL-encoded, AND `form-data`.
   - For image modules (`whyChooseUs`, `category`), use `diskStorage` (`path` + `crypto`) with `upload.single('image')`, and guard `if (req.file)` in `update` so existing images aren't overwritten when no new file is uploaded.
4. **Building the `Color` Module (MVC):**
   - Wired `colorRoutes` in `server.js`.
   - `colors` model: `name`, `code` (hex swatch), `slug`, `order`, `status`, `created_at`, `updated_at`, `deleted_at` + duplicate validator.
   - Routes use `upload.none()` (no `diskStorage`); controller implements `create`, `view`, `detail`, `update`, `changeStatus`, and `destroy`.

## Code Examples
```js
// Single-query bulk status toggle
await ColorModel.updateMany(
  { _id: req.body.id },
  [{ $set: { status: { $not: "$status" }, updated_at: Date.now() } }],
  { updatePipeline: true }
);

// Preserve existing image during update if no new file uploaded
if (req.file) {
  dataSave.image = req.file.filename;
}
```

## Practice Task
- Prepare the React Admin Panel frontend for `material` and `category` integration, implement the `color` module, and add `if (req.file)` image-update guards to `whyChooseUs` and `category`.
