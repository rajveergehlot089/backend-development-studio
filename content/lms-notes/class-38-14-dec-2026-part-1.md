# Class 38: Category UI Integration, `FileReader` Preview & FormData (14-Dec-2026 Part 1)

**LMS Location:** Milestone 07 | Module 13 (`class-14-dec-2026-part-1` — Image Preview & FormData)  
**Duration:** 29:57

## Key Topics Covered
1. **Admin Integration Order & Website `order` Field:**
   - Implement the `View` API before `Change Status`, `Delete`, `Filter`, and `Pagination`.
   - `order` controls display priority on the customer-facing website.
2. **Client-Side Image Preview (`FileReader`) vs Storage:**
   - Hide `<input type="file" />` (`opacity-0`) over a styled dropbox and read `event.target.files[0]` using `FileReader` (`reader.readAsDataURL(file)` + `reader.onloadend`) into `selectedImage` state for preview only.
   - **Never save Base64 URLs in MongoDB** — it bloats API payloads; upload actual files via `FormData` to server storage (or AWS S3 + CloudFront in production).
3. **Create vs Update with `FormData`:**
   - Wired `params.id` to `/categories/details` and passed `event.target` directly so `FormData` automatically sends both file and text fields (matching input `name` attributes to backend keys).

## Code Example
```jsx
const [selectedImage, setSelectedImage] = useState("");

const handleImageChange = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => setSelectedImage(reader.result);
  reader.readAsDataURL(file);
};
```

## Practice Task
- Complete filter implementation in the Admin Panel and continue Category UI integration.
