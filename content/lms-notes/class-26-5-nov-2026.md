# Class 26: Dynamic `$and` + `$or` Query Builder (5-Nov-2026)

**Module:** Module 20 | Understanding the MVC with Ecommerce  
**Duration:** 58:38 (`class-5-nov-2026`)

## Key Topics Covered
1. **Combining `$and` with `$or` Safely:**
   - Soft-delete filtering (`{ deleted_at: null }`) must live inside `$and` so deleted records are excluded *before* `$or` filters run.
   - E-commerce example: filtering `{ price: { $gte: 100, $lte: 500 } }` alongside `{ category: 'electronics' }`.
2. **Standardizing API Flows Across Modules:**
   - Keep one consistent CRUD + filter pattern across catalog modules (Category, Material, Product, Brand, Slider, Country, State, Testimonials) and customize only Auth/Order flows.
3. **Dynamic `$and` + `$or` Builder Pattern:**
   - Maintain `andCondition = [{ deleted_at: null }]` and `orCondition = []`.
   - Push filter objects dynamically using `.push({ ... })` (avoiding reserved JS globals like `status`/`name` as standalone variable names).
   - Attach `if (andCondition.length > 0) condition.$and = andCondition;` and `if (orCondition.length > 0) condition.$or = orCondition;` rather than overwriting `condition`.

## Code Examples
```js
const andCondition = [{ deleted_at: null }];
const orCondition = [];
const condition = {};

if (req.body?.order) {
  andCondition.push({ order: req.body.order });
}
if (req.body?.status !== undefined) {
  orCondition.push({ status: req.body.status });
}

if (andCondition.length > 0) condition.$and = andCondition;
if (orCondition.length > 0) condition.$or = orCondition;

const records = await MaterialModel.find(condition);
```

## Practice Task
- Refactor your `view` API filter builder to use `andCondition` and `orCondition` arrays so soft-deleted documents are never leaked when `$or` filters are active.
