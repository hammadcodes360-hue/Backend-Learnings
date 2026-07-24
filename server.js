const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

/*
 * ========================================
 * 1. SIMULATED DATABASE (In-Memory Arrays)
 * ========================================
 * In production, these live in MongoDB/PostgreSQL.
 * For learning, we use plain arrays so you see
 * exactly what the business logic touches.
 */

const orders = [
  { id: 'ORD-001', customerId: 'CUST-01', productId: 'PROD-01', quantity: 2, unitPrice: 1500, status: 'paid', createdAt: '2026-06-01T10:00:00Z' },
  { id: 'ORD-002', customerId: 'CUST-02', productId: 'PROD-02', quantity: 1, unitPrice: 8000, status: 'paid', createdAt: '2026-06-03T12:30:00Z' },
  { id: 'ORD-003', customerId: 'CUST-01', productId: 'PROD-03', quantity: 5, unitPrice: 200, status: 'pending', createdAt: '2026-06-05T09:15:00Z' },
  { id: 'ORD-004', customerId: 'CUST-03', productId: 'PROD-01', quantity: 3, unitPrice: 1500, status: 'paid', createdAt: '2026-06-10T14:00:00Z' },
  { id: 'ORD-005', customerId: 'CUST-02', productId: 'PROD-04', quantity: 1, unitPrice: 12000, status: 'cancelled', createdAt: '2026-06-12T08:45:00Z' },
  { id: 'ORD-006', customerId: 'CUST-04', productId: 'PROD-02', quantity: 2, unitPrice: 8000, status: 'paid', createdAt: '2026-07-01T11:00:00Z' },
  { id: 'ORD-007', customerId: 'CUST-01', productId: 'PROD-05', quantity: 10, unitPrice: 75, status: 'paid', createdAt: '2026-07-05T16:30:00Z' },
  { id: 'ORD-008', customerId: 'CUST-05', productId: 'PROD-01', quantity: 4, unitPrice: 1500, status: 'pending', createdAt: '2026-07-08T10:00:00Z' },
  { id: 'ORD-009', customerId: 'CUST-03', productId: 'PROD-06', quantity: 1, unitPrice: 25000, status: 'paid', createdAt: '2026-07-12T13:00:00Z' },
  { id: 'ORD-010', customerId: 'CUST-02', productId: 'PROD-03', quantity: 8, unitPrice: 200, status: 'paid', createdAt: '2026-07-15T09:30:00Z' },
];

const customers = [
  { id: 'CUST-01', name: 'Acme Corp', email: 'billing@acme.com', tier: 'premium', joinedAt: '2025-01-15T00:00:00Z' },
  { id: 'CUST-02', name: 'Beta Industries', email: 'orders@beta.com', tier: 'standard', joinedAt: '2025-03-20T00:00:00Z' },
  { id: 'CUST-03', name: 'Gamma Tech', email: 'admin@gamma.tech', tier: 'premium', joinedAt: '2025-06-01T00:00:00Z' },
  { id: 'CUST-04', name: 'Delta Solutions', email: 'info@delta.io', tier: 'standard', joinedAt: '2026-02-10T00:00:00Z' },
  { id: 'CUST-05', name: 'Epsilon Services', email: 'hello@epsi.com', tier: 'basic', joinedAt: '2026-04-05T00:00:00Z' },
];

const products = [
  { id: 'PROD-01', name: 'ERP License - Bronze', category: 'software', unitPrice: 1500 },
  { id: 'PROD-02', name: 'ERP License - Gold', category: 'software', unitPrice: 8000 },
  { id: 'PROD-03', name: 'API Call Pack (1K)', category: 'usage', unitPrice: 200 },
  { id: 'PROD-04', name: 'Onboarding Workshop', category: 'service', unitPrice: 12000 },
  { id: 'PROD-05', name: 'SMS Credit (100)', category: 'usage', unitPrice: 75 },
  { id: 'PROD-06', name: 'Dedicated Server - Monthly', category: 'infra', unitPrice: 25000 },
];

const payments = [
  { id: 'PAY-001', orderId: 'ORD-001', amount: 3000, method: 'card', paidAt: '2026-06-01T10:05:00Z' },
  { id: 'PAY-002', orderId: 'ORD-002', amount: 8000, method: 'bank', paidAt: '2026-06-03T12:35:00Z' },
  { id: 'PAY-003', orderId: 'ORD-004', amount: 4500, method: 'card', paidAt: '2026-06-10T14:05:00Z' },
  { id: 'PAY-004', orderId: 'ORD-006', amount: 16000, method: 'bank', paidAt: '2026-07-01T11:10:00Z' },
  { id: 'PAY-005', orderId: 'ORD-007', amount: 750, method: 'card', paidAt: '2026-07-05T16:35:00Z' },
  { id: 'PAY-006', orderId: 'ORD-009', amount: 25000, method: 'bank', paidAt: '2026-07-12T13:05:00Z' },
  { id: 'PAY-007', orderId: 'ORD-010', amount: 1600, method: 'card', paidAt: '2026-07-15T09:35:00Z' },
];

/*
 * ========================================
 * 2. ASYNC DATABASE FUNCTIONS
 * ========================================
 * Each returns a Promise that resolves after
 * a simulated delay.  This mirrors what a real
 * MongoDB driver (Mongoose) does: every query
 * returns a Promise.
 *
 * Why Promises?
 *   - Database I/O (disk/network) takes 1-50ms.
 *   - JavaScript's Event Loop must NOT block
 *     waiting.  A Promise says "I will give you
 *     the result later; keep working until then."
 *   - await inside an async function lets us
 *     write async code that LOOKS synchronous.
 *     Under the hood, the function is split into
 *     continuation pieces by the JS engine.
 */
/* 
A function to introduce a artificial delay, simulating network latency 
(Latency means interval of time in which dat travel from one side to other side.)  
*/
function simulateLatency(ms = 50) {
  return new Promise((resolve) => setTimeout(resolve, ms));
// SetTimeOut is controlling the function, and its creating promise, 
}

async function getOrders() {
  await simulateLatency();
  return orders;
}

async function getCustomers() {
  await simulateLatency();
  return customers;
}

async function getProducts() {
  await simulateLatency();
  return products;
}

async function getPayments() {
  await simulateLatency();
  return payments;
}

/*
 * ========================================
 * 3. BUSINESS LOGIC FUNCTIONS
 * ========================================
 * Each is a pure function that takes raw data
 * and returns a computed value.  Separating
 * logic from I/O = testable, maintainable code.
 */

/*
 * calculateRevenue()
 * ------------------
 * Business:  The single most important number
 * in any SaaS.  "How much money actually hit
 * the bank?"  We sum only paid orders because
 * pending/cancelled orders are not revenue.
 *
 * Accounting principle: revenue is recognized
 * when payment is received (cash basis) or
 * when service is delivered (accrual).  Here
 * we use cash basis: only paid orders count.
 */
function calculateRevenue(orderList) {
  return orderList
    .filter((order) => order.status === 'paid')
    .reduce((total, order) => total + order.quantity * order.unitPrice, 0);
}

/*
 * calculatePaidOrders()
 * ---------------------
 * Business:  Conversion health.  How many
 * orders turned into actual money?  A low ratio
 * means the checkout/payment flow has friction.
 */
function calculatePaidOrders(orderList) {
  return orderList.filter((order) => order.status === 'paid').length;
}

/*
 * calculatePendingOrders()
 * ------------------------
 * Business:  Revenue at risk.  Every pending
 * order is money that hasn't materialised yet.
 * If this number grows, the finance team needs
 * to trigger dunning (payment reminders).
 */
function calculatePendingOrders(orderList) {
  return orderList.filter((order) => order.status === 'pending').length;
}

/*
 * calculateAverageOrderValue()
 * ----------------------------
 * Business:  AOV tells you customer willingness
 * to spend.  Increasing AOV = healthier unit
 * economics.  It directly impacts CAC payback
 * period:  higher AOV = faster payback.
 */
function calculateAverageOrderValue(orderList) {
  const paidOrders = orderList.filter((order) => order.status === 'paid');
  if (paidOrders.length === 0) return 0;
  const total = paidOrders.reduce((sum, o) => sum + o.quantity * o.unitPrice, 0);
  return Math.round(total / paidOrders.length);
}

/*
 * calculateTopCustomer()
 * ----------------------
 * Business:  The 80/20 rule.  Top customers
 * need white-glove treatment.  This function
 * identifies who generates the most revenue
 * so the CS team can prioritise retention.
 */
function calculateTopCustomer(orderList, customerList) {
  const revenueByCustomer = {};

  for (const order of orderList) {
    if (order.status !== 'paid') continue;
    const lineTotal = order.quantity * order.unitPrice;
    revenueByCustomer[order.customerId] = (revenueByCustomer[order.customerId] || 0) + lineTotal;
  }

  let topCustomerId = null;
  let topRevenue = 0;

  for (const [custId, rev] of Object.entries(revenueByCustomer)) {
    if (rev > topRevenue) {
      topRevenue = rev;
      topCustomerId = custId;
    }
  }

  const customer = customerList.find((c) => c.id === topCustomerId);
  return {
    customerId: topCustomerId,
    name: customer ? customer.name : 'Unknown',
    totalRevenue: topRevenue,
  };
}

/*
 * calculateMonthlyGrowth()
 * ------------------------
 * Business:  Month-over-month revenue growth
 * is the #1 metric VCs and boards track.
 * Negative growth = fix it NOW.
 * Positive growth = find what's working, double down.
 *
 * Formula: ((CurrentMonthRevenue - PreviousMonthRevenue) / PreviousMonthRevenue) * 100
 */
function calculateMonthlyGrowth(orderList) {
  const paidOrders = orderList.filter((o) => o.status === 'paid');

  const revenueByMonth = {};
  for (const order of paidOrders) {
    const month = order.createdAt.slice(0, 7); // "2026-06"
    revenueByMonth[month] = (revenueByMonth[month] || 0) + order.quantity * order.unitPrice;
  }

  const months = Object.keys(revenueByMonth).sort();
  if (months.length < 2) return { growth: 0, months: revenueByMonth };

  const currentMonth = months[months.length - 1];
  const previousMonth = months[months.length - 2];
  const currentRevenue = revenueByMonth[currentMonth];
  const previousRevenue = revenueByMonth[previousMonth];

  const growth = previousRevenue > 0
    ? parseFloat((((currentRevenue - previousRevenue) / previousRevenue) * 100).toFixed(2))
    : 0;

  return { growth, months: revenueByMonth };
}

/*
 * ========================================
 * 4. API ROUTE
 * ========================================
 *
 * GET /api/dashboard/kpi
 *
 * Flow:
 *   React (fetch)  →  Express Route  →  Business Logic  →  Database  →  JSON
 *
 * What Express does internally when this route matches:
 *   1. Parses the URL and method from the incoming HTTP request.
 *   2. Creates req (request) and res (response) objects.
 *   3. Matches the route pattern "/api/dashboard/kpi".
 *   4. Calls the handler function with (req, res, next).
 *   5. The handler reads res.body / res.json to send data
 *      back as HTTP response with Content-Type: application/json.
 *
 * How async/await + Event Loop work here:
 *   - The route handler is an async function.
 *   - When it hits "await getOrders()", it creates a Promise
 *     and IMMEDIATELY returns control to the Event Loop.
 *   - The Event Loop is free to process OTHER requests
 *     (e.g., another user hitting a different endpoint).
 *   - When the simulated 50ms timeout fires, the Promise
 *     resolves, and JavaScript places the CONTINUATION
 *     of this function into the Microtask Queue.
 *   - The Event Loop picks it up on the next tick and
 *     continues execution right after the await.
 *   - This means: the function was "paused" NOT the
 *     entire Node.js process.  Single thread, concurrent I/O.
 */
app.get('/api/dashboard/kpi', async (req, res) => {
  try {
    /*
     * STEP 1: Fetch data from simulated database.
     * All four calls happen SEQUENTIALLY here (one after another).
     * Production tip: Promise.all() to run them in parallel —
     * but we do sequential first so you understand each step.
     *
     * Behind the scenes at each await:
     *   - JS creates a Promise
     *   - Registers the .then() continuation
     *   - Returns to Event Loop
     *   - When simulateLatency()'s setTimeout fires,
     *     the callback calls resolve()
     *   - Promise resolves, .then() fires,
     *     execution resumes inside this function
     */
    const allOrders = await getOrders();
    const allCustomers = await getCustomers();
    const allProducts = await getProducts();
    const allPayments = await getPayments();

    /*
     * STEP 2: Run business logic.
     * These are synchronous — no await needed.
     * A common mistake is awaiting functions that
     * don't return Promises (waste of a microtick).
     */
    const totalRevenue = calculateRevenue(allOrders);
    const paidOrders = calculatePaidOrders(allOrders);
    const pendingOrders = calculatePendingOrders(allOrders);
    const averageOrderValue = calculateAverageOrderValue(allOrders);
    const topCustomer = calculateTopCustomer(allOrders, allCustomers);
    const monthlyGrowth = calculateMonthlyGrowth(allOrders);

    /*
     * STEP 3: Compose the response payload.
     *
     * Dashboard KPI cards typically show:
     *   - A primary number (value)
     *   - A label
     *   - A trend indicator
     *   - A subtitle or comparison
     *
     * Express's res.json() internally:
     *   - Sets Content-Type header to "application/json"
     *   - Calls JSON.stringify() on the object
     *   - Calls res.end() to send the response
     *   - Returns control to the Event Loop
     */
    const kpiPayload = {
      success: true,
      timestamp: new Date().toISOString(),
      data: {
        revenue: {
          label: 'Total Revenue',
          value: totalRevenue,
          currency: 'USD',
          subtitle: 'Life-to-date paid orders',
        },
        paidOrders: {
          label: 'Paid Orders',
          value: paidOrders,
          subtitle: 'Orders successfully fulfilled',
        },
        pendingOrders: {
          label: 'Pending Orders',
          value: pendingOrders,
          subtitle: 'Awaiting payment confirmation',
        },
        averageOrderValue: {
          label: 'Avg Order Value',
          value: averageOrderValue,
          currency: 'USD',
          subtitle: 'Revenue per paid order',
        },
        topCustomer: {
          label: 'Top Customer',
          value: topCustomer.name,
          totalSpent: topCustomer.totalRevenue,
          currency: 'USD',
          subtitle: 'Highest lifetime revenue',
        },
        monthlyGrowth: {
          label: 'Monthly Revenue Growth',
          value: `${monthlyGrowth.growth}%`,
          raw: monthlyGrowth.growth,
          subtitle: 'Month-over-month change',
          breakdown: monthlyGrowth.months,
        },
      },
    };

    res.json(kpiPayload);

  } catch (error) {
    /*
     * Never let an async error crash the server.
     * Express 5 (installed here) automatically catches
     * rejected Promises in async handlers.  Express 4
     * required explicit .catch(next).  Always know
     * which Express version you're on.
     */
    console.error('[KPI ERROR]', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to compute dashboard KPIs',
    });
  }
});

/*
 * ========================================
 * 5. TEACHER ASSIGNMENT ROUTES
 * ========================================
 */

app.get('/', (req, res) => {
  res.json({ message: 'TaskWave API Server Running' });
});

app.get('/api/status', (req, res) => {
  res.json({ status: 'success', message: 'Server is running' });
});

app.get('/api/tasks', (req, res) => {
  res.json([
    { id: 1, title: 'Complete backend setup', completed: false },
    { id: 2, title: 'Learn Express routes', completed: true },
  ]);
});

app.post('/api/tasks', (req, res) => {
  console.log('Received task:', req.body);
  res.json({ success: true, message: 'Task created successfully', task: req.body });
});

/*
 * ========================================
 * 6. START THE SERVER
 * ========================================
 *
 * app.listen() tells Node to:
 *   1. Bind a TCP socket to PORT on 0.0.0.0.
 *   2. Start the Event Loop (Node never exits now).
 *   3. For every incoming HTTP connection, parse the
 *      request and feed it through Express's middleware
 *      pipeline (app.get, app.use, etc.).
 *
 * The Event Loop runs as long as any handle is registered:
 *   - TCP socket listener (from listen())
 *   - Any active timers (setTimeout)
 *   - Any pending I/O callbacks
 */
app.listen(PORT, () => {
  console.log(`[Karobar365] KPI API running on http://localhost:${PORT}`);
});
