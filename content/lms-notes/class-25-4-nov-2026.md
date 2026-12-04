# Class 25: Select Query Part 2 — Pagination, CountDocuments & Operators (4-Nov-2026)

**Module:** Module 20 | Understanding the MVC with Ecommerce  
**Duration:** 50:36 (`class-4-nov-2026`)

## Key Topics Covered
1. **Pagination Metadata (`_paginate`):**
   - Defaults: `limit = 15`, `page = 1`, `skip = (page - 1) * limit`.
   - Return `_paginate: { currentPage, totalPages, totalRecords }` using `Math.ceil(totalRecords / limit)` (explained why `Math.round` fails, e.g. `1.33` -> `1`).
2. **Fast Counting with `.countDocuments()`:**
   - Replaced `totalRecords.length` (which fetches full documents) with `await MaterialModel.find(condition).countDocuments()` using the exact same `condition`.
3. **Dynamic Filtering + Comparison & Logical Operators:**
   - Exact name match: `condition.name = req.body.name`.
   - Comparison operators: `$gt`, `$gte`, `$lt`, `$lte` (e.g., `{ order: { $gte: 6 } }`, `{ status: { $lt: 1 } }`).
   - Logical operators: `$and` (implicit in flat object) and `$or` (`{ $or: [{ order: { $gte: 6 } }, { status: 0 }] }`).

## Code Examples
```js
const limit = Number(req.body?.limit) || 15;
const page = Number(req.body?.page) || 1;
const skip = (page - 1) * limit;

const totalRecords = await MaterialModel.find(condition).countDocuments();
const totalPages = Math.ceil(totalRecords / limit);

const data = await MaterialModel.find(condition)
  .select('name slug status order')
  .sort(sorting)
  .limit(limit)
  .skip(skip);
```

## Practice Task
- Add `_paginate: { currentPage, totalPages, totalRecords }` with `.countDocuments()` and `Math.ceil` to your `view` API, and test `$gte` / `$or` filters in Postman.
