# Class 34: Admin Panel Setup, `edit/:id` Reuse & Client-Side Form Validation (9-Dec-2026)

**LMS Location:** Milestone 07 | Module 13 (`class-9-dec-2026` — React Admin + Backend Integration)  
**Duration:** 51:19

## Key Topics Covered
1. **Running API, Admin Panel & Website Concurrently:**
   - Run all 3 apps together in separate terminals; debug React logs in the browser Console and Node.js logs in the terminal.
2. **Group Routing & Reusing Add/Edit Component (`edit/:id`):**
   - `src/main.js` uses `path` grouping for Admin routes and `element` grouping for Website routes.
   - Added `edit/:id` under the `material` route group reusing the same `AddMaterial` component.
   - Used `useParams()`, `useState`, and `useEffect([params])` with `params?.id` to toggle headings (`Add Material` / `Update Material`) and button labels (`Submit` / `Update`).
3. **Client-Side + Server-Side Validation & `easy-toast`:**
   - `formHandler(event)` validates inputs (`field.value.trim() === ''`), deduplicates error field names with `[...new Set(newErrors)]`, resets form on success, and branches between `materialId` (update) vs create.
   - `errorHandler(event)` (`onKeyUp`) clears fixed errors dynamically via `.includes()` / `.filter()`.
   - Switched to `easy-toast` for built-in delete confirmation popups.

## Code Example
```jsx
const [materialId, setMaterialId] = useState("");
const [error, setError] = useState([]);
const params = useParams();

useEffect(() => {
  setMaterialId(params?.id || "");
}, [params]);

const formHandler = (event) => {
  event.preventDefault();
  const fields = event.target.querySelectorAll("input");
  const newErrors = [];
  fields.forEach((f) => {
    if (f.value.trim() === "") newErrors.push(f.name);
  });
  setError([...new Set(newErrors)]);
  if (newErrors.length === 0) {
    event.target.reset();
    // Call update API if materialId else create API
  }
};
```

## Practice Task
- Set up the static Admin UI from GitHub and implement client-side + server-side validation for Add/Update Material.
