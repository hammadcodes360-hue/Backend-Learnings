// ================================================================
//  FILE  : routes/tasks.js
//  WHAT  : All task-related route handlers live here.
//  ROLE  : Receive requests → Validate → Process → Send response
//
//  This file implements a complete CRUD API (Create, Read, Update, Delete)
//  for a "tasks" resource. The data is stored in an in-memory array.
//
//  IMPORTANT: Data is stored in MEMORY (an array), not a database.
//  When the server restarts, ALL data is lost.
//  This is intentional — it keeps the example simple so you can focus
//  on learning Express routing without needing MongoDB/PostgreSQL yet.
// ================================================================

// ================================================================
//  SECTION 1 — Import Express Router
// ================================================================

/*
 * WHAT IS Router?
 * ===============
 * Router is a built-in Express feature that lets us group related routes
 * into their own "mini-app". Think of it like a separate department:
 *
 *   app (main office)
 *     ├── /api/tasks   →  tasksRouter (task department)
 *     └── /api/users   →  usersRouter (user department)
 *
 * Each department handles its OWN URLs independently.
 *
 * WHY USE DESTRUCTURING ({ Router })?
 * =====================================
 * The express package exports MANY things:
 *
 *   const express = require("express");
 *   express()       →  Creates the app
 *   express.Router  →  Creates a router
 *   express.json()  →  JSON parser middleware
 *   express.static()→  Serves static files
 *
 * Instead of writing:
 *   const express = require("express");
 *   const router = express.Router();
 *
 * We use destructuring to grab ONLY what we need:
 *   const { Router } = require("express");
 *   const router = Router();
 *
 * WHY NOT PUT ROUTES DIRECTLY IN server.js?
 * ==========================================
 * server.js sets up the app (middleware, config, startup).
 * If we put route logic there too, the file grows huge.
 * Splitting into separate files = easier to read, debug, and maintain.
 */
const { Router } = require("express");
const router = Router();

// ================================================================
//  SECTION 2 — In-Memory Data Store
// ================================================================

/*
 * HOW THE DATA STORAGE WORKS:
 *
 *   tasks = []        →  An empty array that holds ALL our task objects.
 *   nextId = 1        →  A counter that gives each new task a unique ID.
 *
 * WHY NOT JUST USE tasks.length + 1 AS THE ID?
 * ==============================================
 * If we delete task with id=2, then add a new one:
 *   tasks.length + 1 = 3 (because array has 3 items left)
 *   But the NEXT available ID should be 4! (IDs should never repeat)
 *
 * Using a separate counter ("nextId") guarantees EVERY task gets
 * a unique ID, even if others were deleted.
 *
 * TASK OBJECT STRUCTURE (what each item in the array looks like):
 *   {
 *     id:        1,              ← Number (unique, auto-incremented)
 *     title:     "Buy milk",     ← String (required, provided by client)
 *     completed: false           ← Boolean (optional, defaults to false)
 *   }
 *
 * LIMITATIONS OF THIS APPROACH (vs. a real database):
 *   ❌ Data resets every time the server restarts
 *   ❌ Only this one server instance can access the data
 *   ❌ No persistence across crashes
 *   ❌ No query language (can't easily say "find tasks where...")
 *
 * For learning routing, this is perfect. For production, use a database.
 */
let tasks = [];
let nextId = 1;

// ================================================================
//  SECTION 3 — Middleware: Input Validation
// ================================================================

/*
 * WHAT IS THIS FUNCTION?
 * ======================
 * validateTitle is a custom middleware that checks if the
 * "title" field in the request body is valid.
 *
 * It runs ONLY on routes that need a title (POST and PUT).
 * It does NOT run on GET or DELETE routes.
 *
 * WHY DO WE NEED THIS?
 * =====================
 * Users WILL send bad data. If we don't check:
 *   ❌ empty strings get stored
 *   ❌ numbers crash the database
 *   ❌ null/undefined cause "TypeError: Cannot read property"
 *   ❌ spaces-only titles look like real data but aren't
 *
 * VALIDATION CHECKS (line by line):
 *
 *   !req.body.title
 *     →  Is title missing entirely?
 *     →  Catches:  POST /api/tasks  (body is empty)
 *     →  Catches:  { "name": "Buy milk" }  (wrong field name)
 *
 *   typeof req.body.title !== "string"
 *     →  Is title a number, boolean, array, or object instead of a string?
 *     →  Catches:  { "title": 42 }
 *     →  Catches:  { "title": true }
 *     →  Catches:  { "title": ["Buy milk"] }
 *
 *   !req.body.title.trim()
 *     →  After removing spaces, is the result empty?
 *     →  "  "  →  .trim()  →  ""  →  !""  →  true  →  VALIDATION FAILS
 *     →  Catches:  { "title": "   " }
 *
 * WHY DO WE RETURN res.status(400).json(...)?
 * ===========================================
 *   return  →  Stops execution immediately. next() is NEVER called.
 *   res     →  The response object.
 *   .status(400) → HTTP status code 400 = "Bad Request" (client's fault).
 *   .json(...)   →  Sends the response as JSON with an error message.
 *
 * HTTP STATUS CODES YOU'LL SEE IN THIS FILE:
 *   200 OK          →  Success (default for most responses)
 *   201 Created     →  Resource was created (POST)
 *   400 Bad Request →  Client sent invalid data
 *   404 Not Found   →  Resource doesn't exist
 */
const validateTitle = (req, res, next) => {
  /*
   * CHECK 1 — Does title exist at all?
   *   If body is {} or has wrong fields, this catches it.
   */
  if (!req.body.title || typeof req.body.title !== "string" || !req.body.title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  /*
   * CLEAN THE DATA before passing it to the route handler.
   * "  Buy milk  ".trim()  →  "Buy milk"
   *
   * This prevents users from accidentally saving leading/trailing spaces.
   * Without this, "Buy milk" and "  Buy milk" would be treated as DIFFERENT titles.
   */
  req.body.title = req.body.title.trim();

  /*
   * next()  →  "I'm done validating. Let the request continue to the route handler."
   * If we skip next(), the request STOPS here and the client waits forever.
   */
  next();
};

// ================================================================
//  SECTION 4 — GET /api/tasks  (Read ALL tasks)
// ================================================================

/*
 * WHAT DOES THIS HANDLE?
 * ======================
 *   GET /api/tasks          →  Returns ALL tasks
 *   GET /api/tasks?completed=true   →  Returns only completed tasks
 *   GET /api/tasks?completed=false  →  Returns only incomplete tasks
 *
 * WHAT IS req.query?
 * ==================
 * req.query contains the query string parameters from the URL.
 *
 *   URL: /api/tasks?completed=true&page=2
 *        ↓
 *   req.query = { completed: "true", page: "2" }
 *
 * IMPORTANT: req.query values are ALWAYS strings!
 *   "true" is a STRING, not a boolean.
 *   That's why we compare with === "true" instead of === true.
 */
router.get("/", (req, res) => {
  /*
   * Step 1 — Start with ALL tasks.
   * By default (no filter), send everything.
   */
  let result = tasks;

  /*
   * Step 2 — Check if client wants to FILTER by completion status.
   *
   * req.query.completed !== undefined
   *   →  "Did the user include ?completed=... in the URL?"
   *
   * If they didn't:  req.query.completed === undefined  →  Skip filter, show all.
   * If they did:     req.query.completed === "true"     →  Filter completed tasks.
   *                  req.query.completed === "false"    →  Filter incomplete tasks.
   *
   * WHY filter() INSTEAD OF find()?
   *   find()  →  Returns the FIRST match (single task).
   *   filter()→  Returns ALL matches (array of tasks).
   *
   *   Multiple tasks can be completed=true, so we use filter().
   */
  if (req.query.completed !== undefined) {
    /*
     * req.query.completed === "true"
     *   →  Boolean comparison (remember, query params are strings)
     *   →  "false" === "true"  →  false
     *   →  "true"  === "true"  →  true
     */
    const isCompleted = req.query.completed === "true";

    /*
     * Array.filter() creates a NEW array with only matching items.
     * Original tasks array is NOT modified (immutable operation).
     *
     * .filter((t) => t.completed === isCompleted)
     *   Goes through EACH task in the array.
     *   If the task's .completed matches what we want, keep it.
     *   If not, skip it.
     */
    result = tasks.filter((t) => t.completed === isCompleted);
  }

  /*
   * Send the result back as JSON.
   *
   * res.json() does TWO things automatically:
   *   1. Converts the JavaScript array/object to JSON string
   *   2. Sets Content-Type header to "application/json"
   *
   * Without res.json(), you'd have to write:
   *   res.setHeader("Content-Type", "application/json");
   *   res.end(JSON.stringify(result));
   */
  res.json(result);
});

// ================================================================
//  SECTION 5 — GET /api/tasks/:id  (Read ONE task by ID)
// ================================================================

/*
 * WHAT IS ":id" IN THE ROUTE?
 * ===========================
 * The colon (:) means "this is a dynamic parameter".
 *
 *   GET /api/tasks/5
 *        ↓
 *   req.params.id = "5"
 *
 *   GET /api/tasks/42
 *        ↓
 *   req.params.id = "42"
 *
 * req.params values are ALWAYS strings!
 * That's why we need Number(req.params.id).
 *
 * WHAT IF SOMEONE VISITS /api/tasks/abc?
 * ======================================
 *   Number("abc")  →  NaN  (Not a Number)
 *   isNaN(NaN)     →  true
 *   We return 400 Bad Request: "Invalid task ID"
 *
 * WHAT IF THE ID DOESN'T EXIST?
 * =============================
 * tasks = [
 *   { id: 1, title: "Buy milk" },
 *   { id: 2, title: "Do laundry" }
 * ]
 *
 *   GET /api/tasks/99
 *        ↓
 *   tasks.find(t => t.id === 99)
 *        ↓
 *   Returns undefined (no task with id=99 exists)
 *        ↓
 *   We return 404 Not Found: "Task not found"
 *
 * WITHOUT THESE CHECKS:
 *   GET /api/tasks/abc  →  NaN  →  .find() fails silently  →  undefined
 *   GET /api/tasks/99   →  undefined  →  res.json(undefined) →  empty response
 *   The client has NO IDEA what went wrong.
 */
router.get("/:id", (req, res) => {
  /*
   * Step 1 — Convert the string ID to a number.
   * "5"  →  Number("5")   →  5
   * "abc"→  Number("abc")  →  NaN
   */
  const id = Number(req.params.id);

  /*
   * Step 2 — Validate that the ID is actually a number.
   * isNaN() checks if the value IS "Not a Number".
   * If true, the URL had something like /api/tasks/apple.
   */
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  /*
   * Step 3 — Search for the task in our array.
   * .find() returns the FIRST element where the callback returns true.
   * If nothing matches, it returns undefined.
   */
  const task = tasks.find((t) => t.id === id);

  /*
   * Step 4 — If no task was found, tell the client.
   * 404 = "Not Found" — the resource doesn't exist.
   */
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  /*
   * Step 5 — Send the task as JSON.
   * The client receives: { "id": 1, "title": "Buy milk", "completed": false }
   */
  res.json(task);
});

// ================================================================
//  SECTION 6 — POST /api/tasks  (Create a NEW task)
// ================================================================

/*
 * ROUTE DEFINITION BREAKDOWN:
 *
 *   router.post("/", validateTitle, (req, res) => { ... })
 *              │       │              │
 *              │       │              └── Route handler (runs AFTER validation)
 *              │       └── Middleware (validate title first)
 *              └── HTTP method: POST
 *
 * MIDDLEWARE CHAIN (the order they run):
 *
 *   1. (from server.js) express.json()   →  Parses body into req.body
 *   2. (from server.js) logger           →  Logs the request
 *   3. (current file)   validateTitle    →  Checks title is valid
 *   4. (current file)   Route handler    →  Creates and saves the task
 *
 * COMMON MISTAKE:
 *   router.post("/", (req, res) => {
 *     // Directly use req.body.title WITHOUT validation
 *   })
 *
 *   Without validateTitle, if title is missing:
 *     req.body.title = undefined
 *     Saved task: { id: 1, title: undefined, completed: false }
 *
 *   That's why validateTitle runs FIRST — it acts as a gatekeeper.
 */
router.post("/", validateTitle, (req, res) => {
  /*
   * Step 1 — Build the new task object.
   *
   *   id: nextId++
   *     →  Uses the current value (1), THEN increments to 2.
   *     →  First task gets id=1, next gets id=2, etc.
   *     →  Equivalent to:
   *          id = nextId;
   *          nextId = nextId + 1;
   *
   *   title: req.body.title
   *     →  Already trimmed by validateTitle middleware above.
   *     →  Safe to use directly.
   *
   *   completed: req.body.completed === true
   *     →  Forces the value to be a BOOLEAN (true or false).
   *     →  If client sends "yes" →  "yes" === true  →  false
   *     →  If client sends true  →  true  === true  →  true
   *     →  If client sends nothing →  undefined === true  →  false
   *     →  This is called "type coercion safety" — we ALWAYS
   *        end up with true or false, never strings or undefined.
   */
  const task = {
    id: nextId++,
    title: req.body.title,
    completed: req.body.completed === true,
  };

  /*
   * Step 2 — Add the new task to the array.
   * Array.push() adds an item to the END of the array.
   *
   * Before:  tasks = [ { id: 1, ... } ]
   * After:   tasks = [ { id: 1, ... }, { id: 2, ... } ]
   */
  tasks.push(task);

  /*
   * Step 3 — Send the response with status 201.
   *
   * 201 = "Created" — the standard status for successful resource creation.
   * We also send the created task back so the client knows what was saved.
   *
   * WHY SEND THE TASK BACK?
   *   The client doesn't have the "id" or "completed" values we assigned.
   *   Sending the complete object lets them use it immediately.
   */
  res.status(201).json(task);
});

// ================================================================
//  SECTION 7 — PUT /api/tasks/:id  (UPDATE an existing task)
// ================================================================

/*
 * WHAT IS PUT USED FOR?
 * =====================
 * PUT replaces or updates an EXISTING resource.
 *
 * Unlike POST (which creates NEW resources), PUT targets a SPECIFIC
 * resource by ID and updates its fields.
 *
 * THE THREE POSSIBLE SCENARIOS:
 *
 *   Client sends title only:     { "title": "New title" }
 *     →  Update title, keep completed unchanged.
 *
 *   Client sends completed only: { "completed": true }
 *     →  Update completed, keep title unchanged.
 *
 *   Client sends both:           { "title": "New", "completed": true }
 *     →  Update both fields.
 *
 * WHY CHECK req.body.title !== undefined?
 * ========================================
 * The client might want to update ONLY the "completed" field:
 *   { "completed": true }
 *
 * If title is NOT provided, we should NOT change the existing title.
 *
 * Without this check, if title is undefined:
 *   task.title = undefined  →  The title gets ERASED!
 *
 * We use the SAME validation logic as validateTitle here because
 * if the client DOES provide title, it must be valid.
 *
 * WHAT IS VALIDATION DUPLICATION?
 * ===============================
 * validateTitle already checks the title. We wrote the same checks
 * here manually because validateTitle runs on POST, but PUT has
 * different logic (title is optional in PUT, required in POST).
 *
 * In a real app, you might refactor this into a shared utility.
 * For learning, it's clearer to see the validation inline.
 */
router.put("/:id", (req, res) => {
  /*
   * Step 1 — Convert and validate the ID (same as GET /:id).
   * This code is duplicated across GET, PUT, and DELETE.
   * In a real app, this would be a helper function.
   */
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  /*
   * Step 2 — Find the task in the array.
   */
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  /*
   * Step 3 — If title was provided, validate and update it.
   *
   * WHY "if (req.body.title !== undefined)"?
   *   The client might update ONLY the "completed" field.
   *   If they didn't send a title, we should NOT touch the existing one.
   *
   * WHY validate AGAIN?
   *   If they DID send a title, we must ensure it's valid.
   *   This prevents:  { "title": "" }  →  empty string title
   *   This prevents:  { "title": "   " }  →  spaces-only title
   */
  if (req.body.title !== undefined) {
    if (typeof req.body.title !== "string" || !req.body.title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }
    task.title = req.body.title.trim();
  }

  /*
   * Step 4 — If completed was provided, update it.
   *
   * Same triple-equals safety as POST:
   *   "yes"  === true  →  false
   *   true   === true  →  true
   *   false  === true  →  false
   *   undefined === true  →  false (but we skip if undefined)
   *
   * If completed was NOT provided, the old value stays unchanged.
   */
  if (req.body.completed !== undefined) {
    task.completed = req.body.completed === true;
  }

  /*
   * Step 5 — Send the updated task back.
   * Since "task" is a reference to the object INSIDE the array,
   * modifying "task" automatically updates the array.
   * We send the updated version to the client.
   */
  res.json(task);
});

// ================================================================
//  SECTION 8 — DELETE /api/tasks/:id  (DELETE a task)
// ================================================================

/*
 * HOW DELETION WORKS:
 * ===================
 * Unlike GET which READS data, DELETE REMOVES it.
 *
 * In our array-based storage, "deleting" means:
 *   Find the position of the task in the array.
 *   Remove that position from the array.
 *
 * WHY USE findIndex() INSTEAD OF find()?
 * =======================================
 *   find()      →  Returns the TASK OBJECT itself.
 *   findIndex() →  Returns the POSITION (index) of the task.
 *
 * To REMOVE something from an array, we need its INDEX, not its value.
 *   splice(index, 1)  →  "Remove 1 item starting at this index."
 *
 * THE TWO STEP APPROACH:
 *   Step 1: findIndex() →  Get the index (e.g., 2)
 *   Step 2: splice()    →  Remove that position from the array
 *
 * If we used find() instead:
 *   const task = tasks.find(t => t.id === id);
 *   tasks.splice(tasks.indexOf(task), 1);
 *   →  This also works! But findIndex() is cleaner — one step instead of two.
 *
 * WHAT HAPPENS TO THE OTHER TASKS?
 * =================================
 * splice() removes the task and SHIFTS remaining items down.
 *
 *   Before:  tasks = [ {id:1}, {id:2}, {id:3} ]
 *   Delete id=2  →  splice(1, 1)
 *   After:   tasks = [ {id:1}, {id:3} ]
 *
 * The remaining tasks KEEP their original IDs. IDs never change.
 */
router.delete("/:id", (req, res) => {
  /*
   * Step 1 — Convert and validate the ID.
   */
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: "Invalid task ID" });
  }

  /*
   * Step 2 — Find the position (index) of this task in the array.
   *
   * findIndex() goes through the array sequentially.
   *   tasks = [ {id:1}, {id:2}, {id:3} ]
   *   findIndex(t => t.id === 2)
   *     →  t.id === 1? No.  →  t.id === 2? Yes!  →  Returns 1
   *
   * If no task matches, findIndex() returns -1.
   *   findIndex(t => t.id === 99)  →  Returns -1
   */
  const index = tasks.findIndex((t) => t.id === id);

  /*
   * Step 3 — If index is -1, the task doesn't exist.
   */
  if (index === -1) {
    return res.status(404).json({ error: "Task not found" });
  }

  /*
   * Step 4 — Remove the task from the array.
   *
   * Array.splice(startIndex, deleteCount)
   *   startIndex  →  Where to start removing
   *   deleteCount →  How many items to remove
   *
   * splice(index, 1) removes exactly ONE item at the found position.
   *
   * WHAT DELETING FROM THE DATABASE WOULD LOOK LIKE (for future reference):
   *   await Task.findByIdAndDelete(id);         // MongoDB / Mongoose
   *   await db.query("DELETE FROM tasks WHERE id = $1", [id]);  // SQL
   */
  tasks.splice(index, 1);

  /*
   * Step 5 — Send a success message.
   *
   * WHY send { message: "..." } INSTEAD of the deleted task?
   *   The task no longer exists. Sending it back might confuse the client.
   *   A simple confirmation message is cleaner.
   *
   * ALTERNATIVE: Send 204 No Content (no body at all).
   *   res.status(204).send();
   *   This is technically more "correct" REST, but gives the client
   *   zero feedback. For learning, the message approach is friendlier.
   */
  res.json({ message: "Task deleted successfully" });
});

// ================================================================
//  SECTION 9 — Export the Router
// ================================================================

/*
 * WHAT DOES module.exports DO?
 * =============================
 * It makes this file's router available to OTHER files via require().
 *
 * Without this line:
 *   server.js writes:  require("./routes/tasks")
 *   Node loads this file, runs all the code...
 *   Then says: "What should I return?" → Nothing → undefined
 *
 * With this line:
 *   module.exports = router;
 *   server.js gets back a Router object with all 5 routes registered.
 *
 * WHAT EXACTLY IS BEING EXPORTED?
 * ===============================
 * The "router" variable contains all the routes we defined:
 *   GET    /          →  List tasks
 *   GET    /:id       →  Get one task
 *   POST   /          →  Create task
 *   PUT    /:id       →  Update task
 *   DELETE /:id       →  Delete task
 *
 * In server.js, these get PREFIXED with "/api/tasks":
 *   GET    /api/tasks          →  List tasks
 *   GET    /api/tasks/:id       →  Get one task
 *   POST   /api/tasks          →  Create task
 *   PUT    /api/tasks/:id       →  Update task
 *   DELETE /api/tasks/:id       →  Delete task
 */
module.exports = router;

// ================================================================
//  END OF FILE
//
//  SUMMARY — What We Learned About CRUD:
//
//  OPERATION  METHOD  URL               WHAT WE DO
//  ────────────────────────────────────────────────────────────
//  Create     POST    /api/tasks        Validate → Build → Push → Respond 201
//  Read All   GET     /api/tasks        Optionally filter by query → Respond
//  Read One   GET     /api/tasks/:id    Validate ID → Find → 404 if missing → Respond
//  Update     PUT     /api/tasks/:id    Validate ID → Find → Update fields → Respond
//  Delete     DELETE  /api/tasks/:id    Validate ID → Find index → Splice → Confirm
//
//  EVERY route follows the same pattern:
//    1. Validate input (wrong data → 400)
//    2. Check existence (not found → 404)
//    3. Perform the operation
//    4. Send the response
//
//  This pattern applies to ALL web APIs, not just Express.
//  Once you understand this, you easily understand next backend development topics.
// ================================================================
