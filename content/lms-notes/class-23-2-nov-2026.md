# Class 23: Validation Methods & Soft-Delete Schema Fields (2-Nov-2026)

**Module:** Module 20 | Understanding the MVC with Ecommerce  
**Duration:** 59:55 (`class-2-nov-2026`)

## Key Topics Covered
1. **Standard Audit & Soft-Delete Schema Fields:**
   - Added standard production fields to schemas: `order` (`default: 0`), `status` (`default: 1`), `created_at` / `updated_at` (`Date.now`), and `deleted_at` (`default: null`) for soft deletes instead of permanently removing records.
2. **Built-in & Regex Schema Validations:**
   - Applied `required`, `min`/`max`, `enum`, and `match` regex patterns for names (`^[a-zA-Z]{2,15}$`), numeric strings (`^[0-9]+$`), and emails.
3. **Custom Async Duplicate Validator:**
   - Wrote a `validate: { validator: async function(v) { ... } }` check querying only active records (`deleted_at: null`) so soft-deleted items do not block re-creating the same name later.
4. **SEO-Friendly Slug Design:**
   - Discussed clean URL slugs and a `while`-loop uniqueness algorithm (`test`, `test-1`, `test-2`, ...).

## Code Examples
```js
const schema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    match: [/^[a-zA-Z ]{2,15}$/, 'Invalid name format'],
    validate: {
      validator: async function (v) {
        const existing = await this.constructor.findOne({ name: v, deleted_at: null });
        return !existing;
      },
      message: 'Name already exists',
    },
  },
  order: { type: Number, default: 0 },
  status: { type: Boolean, default: 1 },
  created_at: { type: Date, default: Date.now },
  deleted_at: { type: Date, default: null },
});
```

## Practice Task
- Add soft-delete (`deleted_at: null`), audit timestamps, regex `match` rules, and a custom async duplicate validator to your Mongoose model.
