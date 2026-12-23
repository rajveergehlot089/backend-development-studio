# Class 39: Conditional Image Validation & Express Static `/uploads` (14-Dec-2026 Part 2)

**LMS Location:** Milestone 07 | Module 13 (`class-14-dec-2026-part-2` — Static Uploads & Edit Validation)  
**Duration:** 22:07

## Key Topics Covered
1. **Debugging File Input Validation (`name="image"`):**
   - Added `name="image"` to `<input type="file" />` so `formHandler` tracks `image`, `name`, and `order` cleanly without empty-string validation bugs.
2. **Conditional Image Validation (Add vs Update):**
   - On **Add**, `image` is required.
   - On **Update**, `image` is optional when `selectedImage` already holds an existing image URL from the Details API — while keeping `name="image"` on the input so `FormData` still sends a new file if chosen.
3. **Serving Uploaded Images with `express.static`:**
   - Configured `server.use('/uploads', express.static('uploads'))` in Express so uploaded images render in the Edit preview and table via `image_URL + image`.

## Code Example
```js
// Backend server.js — serve uploaded images publicly
server.use("/uploads", express.static("uploads"));
```

```jsx
// Frontend Edit form — image optional if selectedImage already exists
if (f.name === "image" && materialId && selectedImage) return;
```

## Practice Task
- Finish **View Category**, **Color**, **Country**, and **Subcategory Add/Update** in the Admin Panel.
