# Class 11 — NodeJS: Render HTML/JSON with EJS

**Duration:** `00:08` (Placeholder) | **Module 20**

## Key Topics
- LMS placeholder video (`YOUR CLASS COMING SOON`); covers configuring Express with EJS (`app.set('view engine', 'ejs')`, `res.render()`) vs JSON APIs (`res.send()`).

## Short Example
```js
app.set("view engine", "ejs");
app.get("/welcome", (req, res) => {
  res.render("index", { title: "WsCube Backend", user: "Rajveer" });
});
```

## Task
Set up `ejs` in an Express app, create `views/index.ejs`, and render dynamic data alongside a `/api/info` JSON route.
