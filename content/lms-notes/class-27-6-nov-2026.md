# Class 27: Regex Search, Element Operators & MVC Folder Architecture (6-Nov-2026)

**Module:** Module 20 | Understanding the MVC with Ecommerce  
**Duration:** 33:19 (`class-6-nov-2026`)

## Key Topics Covered
1. **Edit-Mode Dropdown Edge Case (`$and` + `$or`):**
   - When editing an old record whose referenced item was deactivated (`status: false`), the dropdown API should return active records (`status: true`) **or** that specific selected ID, while still excluding `deleted_at !== null`.
2. **Regex Search & Projection:**
   - Prefix search: `new RegExp('^' + req.body.name, 'i')`.
   - Substring case-insensitive search: `new RegExp(req.body.name, 'i')`.
   - Passing projection as the second argument to `.find(condition, projection)`.
3. **Element Operators (`$exists`, `$type`):**
   - Tested `$exists` and `$type`, noting Mongoose schema `default` values automatically populate omitted fields on save.
4. **Git Workflow & E-Commerce MVC Folder Architecture:**
   - Practiced `git status`, `git add .`, `git commit -m "..."`, `git pull`, `git push`.
   - Designed `src/` separated into `admin/`, `website/`, and `application/` under `controllers/`, `routes/`, and `middleware/`, with 6 standard APIs per module (`create`, `view`, `details`, `update`, `change-status`, `delete`).

## Code Examples
```js
// Case-insensitive search
if (req.body?.name) {
  andCondition.push({ name: new RegExp(req.body.name, 'i') });
}

// Projection + element check
await MaterialModel.find({ deleted_at: null, order: { $exists: true } }, 'name slug status');
```

## Practice Task
- Set up the full `src/` MVC folder structure (`admin`, `website`, `application` subfolders) with the 6 standard module APIs (`create`, `view`, `details`, `update`, `change-status`, `delete`).
