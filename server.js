// ================================================================
//  FILE  : server.js
//  WHAT  : Entry point — this file starts the entire backend.
//  ROLE  : Import → Configure → Listen
//  FLOW  : Load packages → Set up middleware → Mount routes →
//          Start server → Wait for requests
//
//  Think of this file like a restaurant manager:
//    1. Buy ingredients          (require packages)
//    2. Set up the kitchen       (create app, configure middleware)
//    3. Assign waiters to tables (mount routes)
//    4. Open the doors           (listen on a port)
// ================================================================

// ================================================================
//  SECTION 1 — Importing Express
// ================================================================

/*
 * WHAT DOES require("express") DO?
 * ================================
 * require() is Node's built-in function to load code from other files.
 *
 * Node looks for "express" in this order:
 *
 *   Step 1 — Does "express" start with "./" or "../"?
 *            NO → It's not a local file.
 *   Step 2 — Look in the current folder's node_modules/
 *            Found? → YES → Open that folder
 *   Step 3 — Inside node_modules/express/, read package.json
 *            It says: "main": "index.js"
 *   Step 4 — Load index.js → Get the Express function
 *   Step 5 — Store it in the variable called "express"
 *
 *  require("express") returns a FUNCTION, not an object.
 *  We later CALL that function to create our app (see Section 2).
 */
const express = require("express");

/*
 * WHAT IF WE DIDN'T USE EXPRESS AT ALL?
 * ======================================
 * Without Express, we'd have to use Node's built-in "http" module.
 * Here's what that would look like for just ONE route:
 *
 *   const http = require("http");
 *
 *   const server = http.createServer((req, res) => {
 *     // We have to manually check EVERYTHING:
 *     if (req.method === "GET" && req.url === "/api/tasks") {
 *       res.writeHead(200, { "Content-Type": "application/json" });
 *       res.end(JSON.stringify({ message: "Hello" }));
 *     } else if (req.method === "POST" && req.url === "/api/tasks") {
 *       let body = "";
 *       req.on("data", chunk => { body += chunk; });   // Manual body parsing
 *       req.on("end", () => {
 *         const data = JSON.parse(body);               // Manual JSON conversion
 *         res.writeHead(201, { "Content-Type": "application/json" });
 *         res.end(JSON.stringify({ received: data }));
 *       });
 *     } else {
 *       res.writeHead(404);
 *       res.end("Not found");
 *     }
 *   });
 *
 *   server.listen(3000);
 *
 * PROBLEMS with plain Node.js:
 *   ❌ We must manually parse the URL string ourselves
 *   ❌ We must manually collect & parse the request body
 *   ❌ We must manually check the HTTP method (GET/POST/etc.)
 *   ❌ We must manually set every response header
 *   ❌ Adding logging means wrapping every route
 *   ❌ Adding 10 routes means 10x the if/else chains
 *
 * WHAT EXPRESS GIVES US:
 *   ✅ app.get(), app.post() — clean route definitions
 *   ✅ express.json() — automatically parses request bodies
 *   ✅ app.use() — run code on every request (middleware)
 *   ✅ Router — split code into separate files
 *   ✅ req.params, req.query — parsed URL parts
 */

// ================================================================
//  SECTION 2 — Import Your Own Files (Custom Modules)
// ================================================================

/*
 * WHAT IS A CUSTOM MODULE?
 * ========================
 * A ".js" file that exports something using "module.exports".
 * We use "./" to tell Node: "this is a local file, not a package".
 *
 * PATH RULES:
 *   "./middleware/logger"  →  Same folder, then into middleware/logger.js
 *   "./routes/tasks"       →  Same folder, then into routes/tasks.js
 *
 * WITHOUT the "./" Node would search node_modules/ instead.
 * If you write:  require("logger")
 * Node will look:  node_modules/logger/  →  NOT FOUND  →  ERROR
 */

// The "logger" file returns a function (see middleware/logger.js).
// That function will be used later as middleware (Section 4).
const logger = require("./middleware/logger");

// The "tasks" file returns a Router object (see routes/tasks.js).
// A Router is like a mini-app that handles /api/tasks URLs.
const tasksRouter = require("./routes/tasks");

// ================================================================
//  SECTION 3 — Creating the Express Application
// ================================================================

/*
 * express() is a FUNCTION that creates our app object.
 *
 * Think of it like:
 *   const oven = new Oven();     ← Create kitchen appliance
 *   const app   = express();     ← Create Express application
 *
 * The "app" object has methods like:
 *   app.use()       →  Register middleware
 *   app.get()       →  Handle GET requests
 *   app.post()      →  Handle POST requests
 *   app.listen()    →  Start the server
 *   app.set()       →  Configure settings
 */
const app = express();

// ================================================================
//  SECTION 4 — Setting the Port Number
// ================================================================

/*
 * WHAT IS process.env.PORT?
 * =========================
 * process is a global object Node gives us.
 * process.env contains environment variables (settings from outside).
 *
 * In production (e.g. Render, Heroku, Railway), the host provides:
 *   process.env.PORT = "8080"   (some random available port)
 *
 * On your computer, process.env.PORT probably does NOT exist.
 * So it will be "undefined".
 *
 * HOW "||" WORKS HERE:
 * =====================
 *   const x = undefined || 3000;
 *   // Result: 3000   (falls back to the second value)
 *
 * It reads as: "Use PORT if it exists, otherwise use 3000".
 *
 * Side note — "3000" is a STRING in process.env, but we use
 * it as a NUMBER. Express handles this conversion automatically.
 */
const PORT = process.env.PORT || 3000;

// ================================================================
//  SECTION 5 — Middleware: express.json()
// ================================================================

/*
 * WHAT IS MIDDLEWARE?
 * ===================
 * Middleware = a function that runs BETWEEN the request and the route.
 *
 *   Request arrives
 *        ↓
 *   Middleware runs (processes the request)
 *        ↓
 *   Route handler runs (sends the response)
 *
 * Think airport security:
 *   Passenger arrives  →  Security check  →  Boarding gate
 *   Request arrives    →  Middleware       →  Route handler
 *
 * WHAT DOES express.json() DO?
 * =============================
 * When a client sends data in a POST / PUT / PATCH request,
 * the body arrives as raw text (a string). express.json()
 * converts that string into a JavaScript object.
 *
 * CLIENT SENDS:
 *   fetch("/api/tasks", {
 *     method: "POST",
 *     headers: { "Content-Type": "application/json" },
 *     body: JSON.stringify({ title: "Buy milk" })
 *   })
 *
 * ON THE WIRE (what actually travels over the internet):
 *   '{"title":"Buy milk"}'  ← This is a STRING!
 *
 * AFTER express.json():
 *   req.body = { title: "Buy milk" }  ← Now it's an OBJECT!
 *
 * WHAT HAPPENS IF YOU FORGET express.json()?
 * ===========================================
 *   POST /api/tasks
 *   Body: { title: "Buy milk" }
 *        ↓
 *   req.body = undefined
 *        ↓
 *   Your route code crashes:
 *   "Cannot read properties of undefined (reading 'title')"
 *        ↓
 *   500 Internal Server Error sent to client
 *
 * This is one of the MOST COMMON beginner mistakes.
 *
 * express.json() is middleware that runs BEFORE every route.
 * It checks if the request has Content-Type: application/json,
 * reads the raw body, parses it, and puts the result in req.body.
 */
app.use(express.json());

// ================================================================
//  SECTION 6 — Middleware: Custom Logger
// ================================================================

/*
 * This uses our custom logger middleware.
 * The code lives in ./middleware/logger.js (imported above).
 *
 * WHAT THE LOGGER DOES:
 *   Every time ANY request comes in, it prints:
 *   [2024-01-15T10:30:00.000Z] GET /api/tasks
 *
 * WHY IS THIS USEFUL?
 *   You can see every request in your terminal.
 *   Without it, requests are invisible — you wouldn't know
 *   if the server was even being hit.
 *
 * THE THREE MIDDLEWARE PARAMETERS:
 *   req  →  Request object   (what the client sent)
 *   res  →  Response object  (what we'll send back)
 *   next →  Function to call when done (pass control to next step)
 *
 * If next() is NOT called, the request STOPS forever.
 * The client will eventually timeout.
 * Always call next() unless you're sending the response yourself.
 *
 * ORDER MATTERS:
 *   Middleware runs in the ORDER you register it with app.use().
 *   If you put logger AFTER your routes, it would never run
 *   (because routes send responses and end the cycle).
 */
app.use(logger);

// ================================================================
//  SECTION 7 — Mounting the Tasks Router
// ================================================================

/*
 * WHAT DOES THIS LINE DO?
 * =======================
 * It says: "For any URL that starts with /api/tasks,
 *          let tasksRouter handle it."
 *
 * HOW ROUTING WORKS:
 *   app.use("/api/tasks", tasksRouter)
 *        ↓
 *   Request: GET /api/tasks
 *        ↓
 *   Express strips the "/api/tasks" prefix
 *        ↓
 *   Passes "/" to tasksRouter
 *        ↓
 *   tasksRouter matches GET "/"
 *
 * WHAT THE ROUTES LOOK LIKE INSIDE tasksRouter (routes/tasks.js):
 *
 *   router.get("/")         →  Becomes  GET  /api/tasks
 *   router.get("/:id")      →  Becomes  GET  /api/tasks/5
 *   router.post("/")        →  Becomes  POST /api/tasks
 *   router.put("/:id")      →  Becomes  PUT  /api/tasks/5
 *   router.delete("/:id")   →  Becomes  DELETE /api/tasks/5
 *
 * WHAT IF WE DON'T USE A ROUTER?
 * ===============================
 * Without Router, everything would be in this one file:
 *
 *   app.get("/api/tasks", (req, res) => { ... });
 *   app.get("/api/tasks/:id", (req, res) => { ... });
 *   app.post("/api/tasks", (req, res) => { ... });
 *
 * For a small app this is fine. But with 50+ endpoints,
 * this file becomes 2000 lines long and impossible to maintain.
 *
 * Router lets us SPLIT code into separate files:
 *
 *   server.js            (20 lines — just config)
 *   routes/tasks.js      (80 lines — task endpoints only)
 *   routes/users.js      (100 lines — user endpoints only)
 *   routes/products.js   (150 lines — product endpoints only)
 *
 * Each file focuses on ONE thing. This is called
 * "Separation of Concerns" — a fundamental principle
 * of writing clean, maintainable code.
 */
app.use("/api/tasks", tasksRouter);

// ================================================================
//  SECTION 8 — Starting the Server
// ================================================================

/*
 * WHAT DOES app.listen() DO?
 * ==========================
 * It tells your computer: "Open this port and listen for HTTP traffic."
 *
 *   Port 3000  →  A door number on your computer.
 *                  http://localhost:3000 means "this computer, door 3000".
 *
 * Before listen():
 *   App exists in memory, but nothing can reach it.
 *   Like a phone that's built but not plugged in.
 *
 * After listen():
 *   The operating system starts forwarding network traffic
 *   to your Express app. Clients can now connect.
 *
 * THE CALLBACK FUNCTION:
 *   () => { console.log(...) }
 *   This runs ONCE when the server successfully starts.
 *   It does NOT run when a request comes in.
 *   It's just a confirmation message so YOU know it's working.
 *
 * COMMON ERRORS:
 *
 *   Error: listen EADDRINUSE :::3000
 *   ─────────────────────────────────
 *   CAUSE: Port 3000 is already being used by another program.
 *   FIX:   Kill the other program, or change PORT to 3001.
 *
 *   Error: listen EACCES :::80
 *   ───────────────────────────
 *   CAUSE: Ports below 1024 require admin privileges.
 *   FIX:   Use a port above 1024 (like 3000).
 *
 *   No error but browser says "refused to connect"
 *   ────────────────────────────────────────────────
 *   CAUSE: listen() was never called, or it crashed silently.
 *   FIX:   Check your terminal for error messages.
 *
 * WHAT A COMPLETE REQUEST CYCLE LOOKS LIKE:
 * ==========================================
 *
 *   Client (Browser / Postman / Mobile App)
 *        │
 *        │  GET http://localhost:3000/api/tasks
 *        ▼
 *   Operating System (port 3000)
 *        │
 *        ▼
 *   Node.js HTTP Server
 *        │
 *        ▼
 *   Express App (app)
 *        │
 *        ├── 1. express.json() middleware
 *        │      →  Parses body if present (GET has no body, skips)
 *        │
 *        ├── 2. logger middleware
 *        │      →  Prints: [timestamp] GET /api/tasks
 *        │      →  Calls next()
 *        │
 *        ├── 3. Router: app.use("/api/tasks", tasksRouter)
 *        │      →  Matches prefix "/api/tasks"
 *        │      →  Sends rest of URL ("/") to tasksRouter
 *        │      →  tasksRouter matches GET "/"
 *        │
 *        ├── 4. Route handler runs
 *        │      →  res.json([...]) sends response as JSON
 *        │
 *        ▼
 *   Response sent back to client
 *        │
 *        ▼
 *   Client receives JSON data
 */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// ================================================================
//  END OF FILE
//
//  SUMMARY — The Three Pillars of This File:
//
//  1. require()   →  Import code (packages or your own files)
//  2. app.use()   →  Register middleware or mount routers
//  3. app.listen()→  Start the server and accept connections
//
//  If you understand these three lines, you understand Express
//  foundations. Everything else (auth, database, file uploads)
//  builds on top of these same patterns.
// ================================================================
