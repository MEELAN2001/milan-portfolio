/**
 * Long-form case studies, data-driven like the rest of the site's content.
 * `content` is a small block schema (p / h2 / h3 / code / ul / ol / quote)
 * rendered by components/blog/ArticleBody — keeps posts as plain data
 * instead of pulling in an MDX pipeline for three articles.
 *
 * Posts are the highest-leverage SEO asset on the site: a one-page
 * portfolio can only ever rank for its own name, but long-tail,
 * how-I-built-it content is what ranks for the searches recruiters and
 * other engineers actually type.
 */
export const posts = [
  {
    slug: 'playwright-page-object-model-framework',
    title: 'Building a Scalable Playwright Automation Framework with the Page Object Model',
    description:
      'How I structured a Playwright + JavaScript automation framework around the Page Object Model — fixtures, storageState auth, tagged suites — for the NepalNiwas project.',
    date: '2026-12-23',
    readingTime: '7 min read',
    tags: ['Playwright', 'Page Object Model', 'Test Automation', 'JavaScript'],
    projectId: 1,
    content: [
      {
        type: 'p',
        text: "Most Playwright suites fall over the same way: a UI tweak renames one button, and forty tests break because the selector was copy-pasted forty times. On the NepalNiwas project I built the automation framework around the Page Object Model (POM) from day one, specifically to make that failure mode impossible — a selector only ever lives in one place.",
      },
      { type: 'h2', text: 'The problem with flat test files' },
      {
        type: 'p',
        text: "A flat suite where every spec file contains its own locators and login steps looks fast to write at first. It stops being fast the moment the login flow changes, or a data-testid gets renamed — you're now grepping across the whole repo instead of editing one file. The fix isn't more discipline, it's a structure that makes the bad pattern harder to write than the good one.",
      },
      { type: 'h2', text: 'Folder structure' },
      {
        type: 'code',
        lang: 'text',
        code: `tests/
  pages/
    LoginPage.js
    DashboardPage.js
    BookingPage.js
  fixtures/
    auth.fixture.js
  specs/
    smoke/
      login.spec.js
    regression/
      booking-flow.spec.js
  playwright.config.js`,
      },
      {
        type: 'p',
        text: "Each page object exposes behaviour, not locators — a spec calls loginPage.loginAs(user), not page.fill('#email', ...). That one layer of indirection is what actually survives a redesign.",
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `// pages/LoginPage.js
export class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async loginAs(user) {
    await this.goto();
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.submit.click();
    await this.page.waitForURL('/dashboard');
  }
}`,
      },
      { type: 'h2', text: 'Skipping the login screen with storageState' },
      {
        type: 'p',
        text: "Logging in through the UI before every test is slow and it's also not what the test is actually checking. Playwright fixtures let you authenticate once, save the storage state, and reuse it — so a 50-test regression run performs one real login instead of fifty.",
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `// fixtures/auth.fixture.js
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

export const test = base.extend({
  authedPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: 'auth/user.json' });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

// one-time global setup writes auth/user.json
export async function globalSetup(config) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await new LoginPage(page).loginAs({ email: 'qa@example.com', password: '...' });
  await page.context().storageState({ path: 'auth/user.json' });
  await browser.close();
}`,
      },
      { type: 'h2', text: 'Tagging smoke vs. full regression' },
      {
        type: 'p',
        text: "Not every PR needs the full suite. I tag critical-path specs with @smoke and gate pull requests on that subset in CI, then run the full regression suite on a schedule and before release — so feedback on a PR comes back in minutes, not the better part of an hour.",
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `test('user can complete a booking @smoke', async ({ authedPage }) => {
  const booking = new BookingPage(authedPage);
  await booking.createBooking({ date: '2027-01-10', guests: 2 });
  await expect(booking.confirmation).toBeVisible();
});`,
      },
      {
        type: 'code',
        lang: 'bash',
        code: `# CI: fast gate on every PR
npx playwright test --grep @smoke

# nightly: full regression
npx playwright test`,
      },
      { type: 'h2', text: 'What actually moved the needle' },
      {
        type: 'ul',
        items: [
          "Locators by role/label (getByRole, getByLabel) over CSS selectors — they break far less often because they track what the user sees, not implementation detail.",
          'storageState auth fixtures — cut suite runtime meaningfully by removing redundant logins from every test.',
          '@smoke tagging — PR feedback loop measured in minutes, not the time for a full regression pass.',
          'One assertion style per concern — UI state assertions live in the spec, not buried inside the page object.',
        ],
      },
      {
        type: 'p',
        text: 'The framework and full test suite for this project are on GitHub — linked below.',
      },
    ],
  },
  {
    slug: 'postman-api-testing-workflow',
    title: 'A Practical Workflow for REST API Testing with Postman',
    description:
      'The Postman workflow I use for REST API validation: environment-scoped collections, pre-request auth scripts, chained requests, and running it all in CI with Newman.',
    date: '2026-12-23',
    readingTime: '6 min read',
    tags: ['API Testing', 'Postman', 'REST', 'CI/CD'],
    content: [
      {
        type: 'p',
        text: "API testing catches defects earlier and cheaper than UI automation — you're asserting on a JSON contract, not waiting for a page to render. But a Postman workspace with a hundred loose requests and no structure is just as hard to maintain as a flat Playwright suite. The workflow below is what I run on every project that has a REST API to validate.",
      },
      { type: 'h2', text: 'Organize by resource, not by test case' },
      {
        type: 'p',
        text: "A collection folder per resource (Users, Bookings, Payments) with CRUD requests inside, rather than one folder per user story. Resources are stable; user stories churn. This is also what makes the collection double as living API documentation.",
      },
      { type: 'h2', text: 'Environments, not hardcoded values' },
      {
        type: 'p',
        text: 'Base URL, auth token, and test user IDs live in a Postman environment, never typed into the request itself. Swapping {{baseUrl}} between a staging and dev environment variable means the same collection runs anywhere without edits.',
      },
      { type: 'h2', text: 'Auth via a pre-request script' },
      {
        type: 'p',
        text: "Rather than pasting a bearer token that expires, a pre-request script on the collection logs in and stores a fresh token as an environment variable before every request runs.",
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `// Collection > Pre-request Script
const loginReq = {
  url: pm.environment.get('baseUrl') + '/auth/login',
  method: 'POST',
  header: { 'Content-Type': 'application/json' },
  body: {
    mode: 'raw',
    raw: JSON.stringify({
      email: pm.environment.get('testUserEmail'),
      password: pm.environment.get('testUserPassword'),
    }),
  },
};

pm.sendRequest(loginReq, (err, res) => {
  if (!err) pm.environment.set('authToken', res.json().token);
});`,
      },
      { type: 'h2', text: 'Chaining requests' },
      {
        type: 'p',
        text: 'A POST response often needs to feed the next request — create a booking, then verify it with GET /bookings/{id}. The test script on the POST captures the id into an environment variable the next request reads.',
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `// POST /bookings — Tests tab
pm.test('status is 201', () => pm.response.to.have.status(201));

const body = pm.response.json();
pm.environment.set('bookingId', body.id);

pm.test('response has expected shape', () => {
  pm.expect(body).to.have.property('id');
  pm.expect(body).to.have.property('status', 'confirmed');
});

pm.test('response time is under 400ms', () => {
  pm.expect(pm.response.responseTime).to.be.below(400);
});`,
      },
      { type: 'h2', text: "Don't skip the negative tests" },
      {
        type: 'p',
        text: 'The happy path is the easy 20%. A request with an expired token should return 401, a malformed payload should return 400 with a useful error body, and a request for someone else\'s resource should return 403 — not 200 with someone else\'s data. Those three cases catch more real bugs than another passing-path assertion.',
      },
      { type: 'h2', text: 'Running it in CI with Newman' },
      {
        type: 'p',
        text: 'The collection and environment both export to JSON, which Newman (Postman\'s CLI runner) executes headlessly — so the same suite that runs locally in the Postman UI also gates the pipeline.',
      },
      {
        type: 'code',
        lang: 'bash',
        code: `npm install -g newman
newman run api-tests.postman_collection.json \\
  -e staging.postman_environment.json \\
  --reporters cli,junit \\
  --reporter-junit-export results.xml`,
      },
      {
        type: 'ul',
        items: [
          'Resource-first folder structure — doubles as API documentation.',
          'Environments for every value that changes between staging and production — never a hardcoded URL or token.',
          'A pre-request auth script instead of a token someone has to remember to refresh.',
          'Negative-path tests (401 / 400 / 403) alongside the happy path — this is where most real defects hide.',
          'Newman in CI so the same collection gates the pipeline, not just a developer\'s laptop.',
        ],
      },
    ],
  },
  {
    slug: 'k6-vs-jmeter-performance-testing',
    title: 'K6 vs JMeter: Choosing the Right Performance Testing Tool',
    description:
      "A practical comparison of K6 and JMeter for performance testing — when I reach for each, with a working K6 script and the thresholds that turn performance budgets into a build gate.",
    date: '2026-12-23',
    readingTime: '6 min read',
    tags: ['K6', 'JMeter', 'Performance Testing', 'Load Testing'],
    projectId: 5,
    content: [
      {
        type: 'p',
        text: "Functional tests answer 'does it work.' Performance tests answer 'does it work when 500 people hit it at once' — a different failure mode entirely, and one that only shows up under load. I use both K6 and JMeter, but for different jobs, and picking the wrong one for a given job wastes a lot of time.",
      },
      { type: 'h2', text: 'K6: scriptable, CI-native, lightweight' },
      {
        type: 'p',
        text: 'K6 tests are written in JavaScript, run from the command line, and produce a pass/fail exit code — which means a performance budget can gate a pipeline the same way a unit test does. It has no GUI, which is exactly the point: it is built to live in CI, not to be clicked through.',
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },  // ramp up
    { duration: '1m', target: 20 },   // steady state
    { duration: '10s', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<400'], // 95% of requests under 400ms
    http_req_failed: ['rate<0.01'],   // error rate under 1%
  },
};

export default function () {
  const res = http.get('https://staging.example.com/api/listings');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}`,
      },
      {
        type: 'code',
        lang: 'bash',
        code: `k6 run load-test.js
# exits non-zero if a threshold fails — drop straight into a CI gate`,
      },
      { type: 'h2', text: 'JMeter: deep protocol support, mature reporting' },
      {
        type: 'p',
        text: "JMeter's GUI test plan is slower to build than a K6 script, but it earns that cost on larger campaigns: a rich plugin ecosystem, support for protocols beyond plain HTTP (JDBC, JMS, SOAP), and listener-based reports that are easier to hand to a non-engineer stakeholder after a stress-test campaign.",
      },
      { type: 'h2', text: 'When I reach for each' },
      {
        type: 'ul',
        items: [
          'K6 — a performance budget wired into CI/CD, so a regression fails the pipeline before it reaches staging.',
          'K6 — quick, scriptable load checks during active development, versioned alongside the code like any other test.',
          'JMeter — a full stress/soak-test campaign ahead of a major release, especially with non-HTTP backends in the mix.',
          'JMeter — when the output needs to go to a stakeholder who wants a GUI report, not a CLI log.',
        ],
      },
      { type: 'h2', text: 'Metrics that actually matter' },
      {
        type: 'p',
        text: 'Average response time hides the problem. The metrics worth setting a threshold on are p95/p99 latency (what your slowest real users experience), error rate under load, and throughput at the point latency starts climbing — that inflection point is your actual capacity, not whatever number marketing wants to quote.',
      },
      {
        type: 'quote',
        text: 'A performance test that only reports an average is a test that is hiding its own most important result.',
      },
      {
        type: 'p',
        text: 'Treat the threshold the same way you treat a failing assertion in a functional test: it blocks the merge. That single habit is what turns performance testing from a once-a-quarter fire drill into a property the codebase actually maintains.',
      },
    ],
  },
  {
    slug: 'security-testing-mindset-for-qa',
    title: 'Bringing a Security Testing Mindset to QA Automation',
    description:
      'How an Ethical Hacking background changes the way I design test cases — OWASP Top 10 risks turned into concrete, automatable checks: IDOR, security headers, and injection payloads as negative test data.',
    date: '2026-12-23',
    readingTime: '6 min read',
    tags: ['Security Testing', 'OWASP', 'Burp Suite', 'Test Design'],
    content: [
      {
        type: 'p',
        text: "A functional test asks 'does this work for the user it's meant for.' A security test asks the question most functional suites never ask at all: 'what happens when it's used by someone it's not meant for.' Before QA automation, I spent time doing web and application penetration testing — OWASP Top 10 testing, Burp Suite, SQL injection — and that background changes which test cases get written, not just how they get automated.",
      },
      { type: 'h2', text: "You don't need a pentest engagement to catch the common ones" },
      {
        type: 'p',
        text: "Most teams treat security testing as a separate, occasional engagement run by someone else. A handful of OWASP Top 10 categories, though, translate directly into test cases any QA engineer can write and automate alongside the regular regression suite — no dedicated security team required.",
      },
      { type: 'h3', text: "Broken access control: the IDOR test" },
      {
        type: 'p',
        text: "Insecure Direct Object Reference is the single highest-value test I add to any API suite: log in as User A, grab an object ID that belongs to User B (a booking, an invoice, a profile), and request it with User A's token. The only acceptable response is 403 or 404 — a 200 means every user on the platform can read every other user's data by changing a number in the URL.",
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `test("user cannot access another user's booking via ID (IDOR) @security", async ({ request }) => {
  const res = await request.get(\`/api/bookings/\${otherUsersBookingId}\`, {
    headers: { Authorization: \`Bearer \${currentUserToken}\` },
  });

  expect([403, 404]).toContain(res.status());
});`,
      },
      { type: 'h3', text: 'Security misconfiguration: headers as a smoke-test assertion' },
      {
        type: 'p',
        text: 'Missing security headers are one of the cheapest things to check and one of the most commonly skipped, because they never show up in a functional test plan. I add them as a standing assertion in the smoke suite — if a header silently disappears after a config change, it fails the next PR, not a security audit six months later.',
      },
      {
        type: 'code',
        lang: 'javascript',
        code: `test('API responses include core security headers @smoke', async ({ request }) => {
  const res = await request.get('/api/profile');
  const headers = res.headers();

  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBeTruthy();
  expect(headers['strict-transport-security']).toContain('max-age');
});`,
      },
      { type: 'h3', text: 'Injection: malicious payloads as negative test data' },
      {
        type: 'p',
        text: "Every input field already gets a negative-path test for malformed data (covered in the API testing workflow) — extending that same test with a handful of classic SQLi and XSS payloads as additional input values costs almost nothing and catches the input validation gaps that boundary-value testing alone misses. The assertion stays simple: the payload comes back sanitized or rejected, never reflected and never executed.",
      },
      {
        type: 'ul',
        items: [
          "' OR '1'='1 — the field should reject it as invalid input, not execute it as part of a query.",
          '<script>alert(1)</script> — should be returned HTML-escaped in any field later rendered back to a user.',
          'An authorization header for a different, lower-privilege role — the endpoint should still enforce the same access-control check it does for a browser-driven request.',
        ],
      },
      { type: 'h2', text: 'Where Burp Suite still earns its place' },
      {
        type: 'p',
        text: "Automated checks are great for regression — they catch a known risk reappearing. They are not how you find a new one. Burp Suite's proxy and repeater still do the exploratory work: intercept a real request, tamper with it by hand, see what the server actually allows, and only then turn the finding into a scripted assertion that keeps watching for it on every future build.",
      },
      {
        type: 'quote',
        text: 'Automation catches the risks you already know about. Exploratory testing is how you find the next one.',
      },
      {
        type: 'p',
        text: "Participating in bug-hunting programs and completing CEH v10 training reinforced the same habit that now shows up in every test case review I do: for every happy-path assertion, ask what the unauthorized, malformed, or malicious version of that same request would do — and if the answer isn't obvious, that's the next test case.",
      },
    ],
  },
  {
    slug: 'playwright-cicd-github-actions-jenkins',
    title: 'Wiring Playwright into CI/CD: GitHub Actions and Jenkins Pipelines That Actually Gate Releases',
    description:
      'A Playwright test suite that only runs on a laptop is a suggestion, not a safety net. Here is how I wire @smoke-tagged suites into GitHub Actions and Jenkins as a required, merge-blocking check.',
    date: '2026-12-23',
    readingTime: '7 min read',
    tags: ['CI/CD', 'GitHub Actions', 'Jenkins', 'Playwright'],
    projectId: 5,
    content: [
      {
        type: 'p',
        text: "A test suite that only runs when a developer remembers to run it locally isn't a safety net — it's a suggestion. The suite only earns its keep once it runs automatically on every pull request and is wired up so a failure actually blocks the merge button, not just posts a red X someone can scroll past.",
      },
      { type: 'h2', text: 'The target: a required status check, not a notification' },
      {
        type: 'p',
        text: 'The end state I build toward on every project is the same: a branch protection rule that marks the Playwright job as a required status check, so GitHub (or Jenkins\' equivalent merge gate) refuses the merge until it\'s green. Everything below is in service of that one rule.',
      },
      { type: 'h2', text: 'GitHub Actions: the PR gate' },
      {
        type: 'code',
        lang: 'yaml',
        code: `name: E2E Tests

on:
  pull_request:
    branches: [main]

jobs:
  playwright:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - run: npm ci
      - run: npx playwright install --with-deps chromium

      # Fast gate: tagged smoke suite only, so PR feedback is minutes not an hour
      - run: npx playwright test --grep @smoke

      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7`,
      },
      {
        type: 'p',
        text: "Two details matter more than they look: caching npm so the job doesn't reinstall dependencies on every run, and uploading the HTML report only on failure — so a broken test comes with a trace and screenshots attached to the PR, not just a line in a log the reviewer has to go dig for.",
      },
      { type: 'h2', text: 'A nightly job for the full regression suite' },
      {
        type: 'p',
        text: "The full suite — not just @smoke — runs on a schedule instead of on every PR, so slower, broader coverage still happens daily without taxing every single pull request's feedback loop.",
      },
      {
        type: 'code',
        lang: 'yaml',
        code: `on:
  schedule:
    - cron: '0 2 * * *'  # 2am UTC nightly
  workflow_dispatch: {} # also runnable by hand

jobs:
  full-regression:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test   # no --grep: full suite, all browsers`,
      },
      { type: 'h2', text: 'Jenkins: the same gate, declarative pipeline' },
      {
        type: 'p',
        text: 'Where the project runs on Jenkins instead, the same two-tier structure holds — a fast smoke stage gating the build, with the HTML report published through the HTML Publisher plugin so the result is one click from the build page, not a file someone has to pull off disk.',
      },
      {
        type: 'code',
        lang: 'groovy',
        code: `pipeline {
  agent any

  stages {
    stage('Install') {
      steps { sh 'npm ci && npx playwright install --with-deps' }
    }
    stage('E2E Smoke') {
      steps { sh 'npx playwright test --grep @smoke' }
    }
  }

  post {
    always {
      publishHTML(target: [
        reportDir: 'playwright-report',
        reportFiles: 'index.html',
        reportName: 'Playwright Report',
        keepAll: true,
      ])
    }
  }
}`,
      },
      { type: 'h2', text: "Flaky tests: quarantine, don't just add retries" },
      {
        type: 'p',
        text: "Setting retries: process.env.CI ? 2 : 0 in playwright.config.js absorbs genuine CI timing flakiness, and that's a reasonable default. It's a different thing entirely from a test that fails for a real reason and gets \"fixed\" by cranking retries up until it passes — that just teaches the pipeline to ignore a real signal. A test that's genuinely unreliable gets an explicit @quarantine tag, is excluded from the required gate, and goes on a list that gets reviewed — not silently retried into looking green.",
      },
      {
        type: 'ul',
        items: [
          '@smoke tag gates every PR — minutes, not the full suite.',
          'Full suite runs nightly on a schedule, not on every push.',
          'The smoke job is a required status check in branch protection — this is the step that actually blocks a bad merge, everything above just makes the check fast and trustworthy.',
          "Retries absorb timing noise; a @quarantine tag — not more retries — is how a genuinely broken test gets handled.",
        ],
      },
    ],
  },
  {
    slug: 'writing-bug-reports-developers-act-on',
    title: 'Writing Bug Reports and Test Cases Developers Actually Act On',
    description:
      'The anatomy of a bug report that gets fixed without a single clarifying question back, a simple test case structure that scales across a regression suite, and why "Fixed" and "Verified" need to stay two separate states.',
    date: '2026-12-23',
    readingTime: '6 min read',
    tags: ['Test Case Design', 'Defect Management', 'Jira', 'QA Process'],
    content: [
      {
        type: 'p',
        text: "The best bug report is the one that gets fixed without a single clarifying question back to whoever filed it. Every missing detail in a report — which environment, what preceded the error, what was actually expected — is a context-switch tax on the developer who picks it up next. Writing and maintaining test cases, defect reports, and QA documentation across every role I've had is where this turned from a habit into a format.",
      },
      { type: 'h2', text: 'The anatomy of a report worth reading' },
      {
        type: 'ul',
        items: [
          'Title: specific and searchable — "Booking confirmation email not sent when guest count is 0" beats "Email bug" every time someone searches the tracker for this later.',
          'Environment: browser/device/build version — "works on my machine" is usually an environment difference, not a ghost.',
          'Preconditions: what state the system needs to be in before the steps even start (logged in as X, cart contains Y).',
          'Steps to reproduce: numbered, minimal — the fewest steps that still trigger it, not the ones that happened to be done when it was found.',
          'Expected vs. actual: stated separately, not folded into one sentence — this is the line a developer reads first.',
          'Evidence: screenshot, screen recording, or a log/network trace — the single highest-leverage addition to any report, and the easiest to skip under time pressure.',
          "Severity and a one-line why: not just \"High\" but \"High — blocks checkout for any guest-only booking,\" so triage doesn't need to re-derive the impact from scratch.",
        ],
      },
      { type: 'h2', text: 'A test case is the same discipline, applied before the bug exists' },
      {
        type: 'p',
        text: 'A test case needs the same minimal, unambiguous steps as a good bug report, plus one thing a bug report doesn\'t: a stated expected result written before the test is ever run, so there\'s no room to quietly redefine "pass" after seeing what the system actually does.',
      },
      {
        type: 'code',
        lang: 'text',
        code: `ID: TC-042
Title: Guest checkout fails gracefully with an expired promo code
Precondition: Cart has 1+ item; promo code PROMO10 has expired
Steps:
  1. Add item to cart
  2. Enter PROMO10 at checkout
  3. Submit
Expected: Inline error "This code has expired" shown; cart total unchanged
Tags: regression, checkout, negative`,
      },
      {
        type: 'p',
        text: "Tagging test cases by type — smoke, regression, negative, security — the same way as the automated suite, means a QA engineer can pull exactly the subset relevant to a given release instead of mentally filtering a few hundred rows by memory every single cycle.",
      },
      { type: 'h2', text: '"Fixed" and "Verified" are not the same state' },
      {
        type: 'p',
        text: "A defect lifecycle that goes straight from In Progress to Closed the moment a developer merges a fix is missing a step, and it's the step that actually matters: Verified, where QA re-tests the original repro steps against the fix before the ticket closes. The gap between a developer's \"I fixed it\" and QA's \"I confirmed it\" is exactly where regressions quietly come back — a fix that resolves the reported symptom but reintroduces the bug under a slightly different precondition, which nobody re-checked because the ticket was already closed.",
      },
      {
        type: 'quote',
        text: "A ticket that closes itself on merge is trusting the person who wrote the bug to also confirm it's gone.",
      },
      {
        type: 'p',
        text: "None of this is about more process for its own sake. A precise title, a stated expected result, and a Verified step that's actually enforced are the difference between a tracker that reflects reality and one that just reflects how busy everyone was the day a ticket got closed.",
      },
    ],
  },
];

export function getPostBySlug(slug) {
  return posts.find((p) => p.slug === slug);
}

export function formatPostDate(dateStr) {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
