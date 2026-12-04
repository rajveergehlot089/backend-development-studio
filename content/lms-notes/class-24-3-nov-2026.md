# Class 24: Select Query Methods, Unique Slugs & Sorting (3-Nov-2026)

**Module:** Module 20 | Understanding the MVC with Ecommerce  
**Duration:** 59:53 (`class-3-nov-2026`)

## Key Topics Covered
1. **Unique Slug Generation (`slugify`):**
   - Used `slugify(name, { lower: true, strict: true, trim: true })` with an `async generateUniqueSlug(model, baseSlug)` helper that loops while `await model.findOne({ slug, deleted_at: null })` exists, appending `-1`, `-2`, etc.
2. **Why to Avoid `index: true` with Soft Deletes:**
   - Soft-deleted documents stay in MongoDB (`deleted_at !== null`). A unique MongoDB index (`index: true` / `unique: true`) would block re-adding a previously soft-deleted name.
3. **Clean Validation Error Formatting:**
   - Converted `error.errors` into a flat `{ [field]: error.errors[field].message }` object using a `for..in` loop.
4. **Admin vs. Website View APIs & Dynamic Sorting:**
   - **Admin API:** `.select('name slug status order')`, filter `{ deleted_at: null }`, default sort `{ _id: 'desc' }`.
   - **Website API:** `.select('name slug')`, filter `{ deleted_at: null, status: true }`, default sort `{ order: 'asc', _id: 'desc' }`.
   - Dynamic sort switch via `req.body?.sorting` (`1` = name asc, `2` = name desc, `3` = order asc, `4` = order desc).

## Code Examples
```js
async function generateUniqueSlug(model, baseSlug) {
  let slug = baseSlug;
  let count = 0;
  while (await model.findOne({ slug, deleted_at: null })) {
    count++;
    slug = `${baseSlug}-${count}`;
  }
  return slug;
}

// Clean error formatting
const errorMessages = {};
for (let key in error.errors) {
  errorMessages[key] = error.errors[key].message;
}
```

## Practice Task
- Build separate Admin and Website `view` APIs with `.select()`, soft-delete filtering, unique slug generation, and dynamic `req.body?.sorting`.
