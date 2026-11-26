import type { Post } from "../posts";

export const practiceGuides: Post[] = [
  {
    slug: "next-image-sizes-for-blog-covers",
    title: "Size Blog Cover Images So They Stay Sharp on Every Screen",
    description:
      "Use next/image for local 16:9 covers, set a real sizes value, and keep the hero sharp without shipping a huge file to a phone.",
    excerpt:
      "A practical way to serve local blog covers with next/image so the card, the hero, and the phone each download a fitting file.",
    category: "Next.js",
    date: "2026-10-14",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/next-image-local-covers.jpg",
    tags: ["Next.js", "Images", "Performance", "Blog"],
    content: [
      {
        type: "paragraph",
        text: "A cover that looks crisp on a desktop and light on a phone is a layout decision, not a Photoshop export. Next.js can resize a local file into several widths and let the browser pick one. That only works when the Image component knows how wide the picture will be on the page. A missing sizes value makes the browser assume the image is full viewport width, so a small card still downloads a hero-sized file.",
      },
      {
        type: "paragraph",
        text: "Keep the master file in public/images and reference it with a path that starts at the site root, such as /images/cover.jpg. Files in public are served as static assets. next/image still optimizes them: it generates a srcset, picks a modern format when the browser accepts one, and caches the result. You do not add a remote pattern for a file that already lives in the repo.",
      },
      {
        type: "heading",
        level: 2,
        id: "frame",
        text: "Give the picture a frame, then fill it",
      },
      {
        type: "paragraph",
        text: "A 16:9 cover needs a box with a known aspect ratio. The image uses fill and sits inside a relative parent. object-cover crops the edges instead of stretching the photo. The alt text describes the scene a reader would miss if the file failed, in one calm sentence.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "components/Cover.tsx",
        code: "import Image from \"next/image\";\n\nexport function Cover({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {\n  return (\n    <div className=\"relative aspect-[16/9] overflow-hidden rounded-2xl\">\n      <Image\n        src={src}\n        alt={alt}\n        fill\n        priority={priority}\n        sizes=\"(min-width: 1024px) 42rem, 100vw\"\n        className=\"object-cover\"\n      />\n    </div>\n  );\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "sizes",
        text: "Write sizes for the slot, not the file",
      },
      {
        type: "paragraph",
        text: "sizes is a CSS media list that ends in a width. It answers one question: how wide will this image be drawn? On an article page the column might be 42rem once the viewport is at least 1024px, and nearly the full viewport below that. A home-page card in a three-column grid is closer to 33vw on a large screen and full width on a phone. Use a different sizes string for each slot. Reusing the hero string on a card is how a grid of twelve covers becomes a multi-megabyte page.",
      },
      {
        type: "table",
        headers: ["Slot", "sizes value", "Why"],
        rows: [
          ["Article hero", "(min-width: 1024px) 42rem, 100vw", "The reading column is the widest the photo gets."],
          ["Three-up card", "(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw", "The card is a third of the grid, then half, then full width."],
          ["Open Graph only", "Do not use next/image", "Social cards want a fixed 1200×630 file, not a srcset."],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "priority",
        text: "Mark one image as the first paint",
      },
      {
        type: "paragraph",
        text: "priority on the article hero tells Next.js to preload that image. It belongs on the single picture that is visible when the article opens. Cards below the fold stay lazy, which is the default. Putting priority on every card in a list makes the browser fetch them all at once and cancels the benefit.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Export covers at 16:9, around 1600 pixels wide. Next.js will make smaller copies.",
          "Use a real photograph or illustration. Leave words out of the file so a title change does not require a new export.",
          "Write alt text that names the subject. Decorative duplicates of the title can use an empty alt only when the title is already next to the image.",
          "Keep remote hosts in images.remotePatterns. A local public file does not need an entry.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "check",
        text: "Check the request, not the preview",
      },
      {
        type: "paragraph",
        text: "Open the article, then the network panel, and filter for the image. On a narrow window you should see a width parameter well under the master file. Widen the window and the chosen width should step up. If every viewport requests the same large width, the sizes string does not match the CSS. Fix the string before you compress the master again. Compression cannot repair a browser that was told the picture is 100vw inside a 280-pixel card.",
      },
      {
        type: "note",
        title: "A cover is still content",
        text: "The image helps a reader recognize the guide. The article has to stand on its own if the file is slow or blocked. Put the point of the piece in the first paragraph, and treat the cover as the picture that supports it.",
      },
    ],
  },
  {
    slug: "postgres-index-that-matches-the-query",
    title: "Add the Postgres Index That Matches the Query You Run",
    description:
      "Read the WHERE and ORDER BY of a page query, then add one Postgres index that matches that shape, including a partial index for published rows.",
    excerpt:
      "How to look at a real SELECT and add the smallest Postgres index that makes that page fast.",
    category: "PostgreSQL",
    date: "2026-10-14",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/postgres-query-index.jpg",
    tags: ["PostgreSQL", "Supabase", "Performance", "SQL"],
    content: [
      {
        type: "paragraph",
        text: "An index is a sorted side structure Postgres can walk instead of reading the whole table. It helps only when it matches the query. A random index on a column nobody filters is extra writing on every insert and zero help on the page that is slow. Start from the SELECT the page actually runs, then add the smallest index that matches that shape.",
      },
      {
        type: "paragraph",
        text: "A blog home page usually wants the newest published posts, limited to a page of results. The slow version reads every row, throws away drafts, sorts what remains, and keeps twelve. On a small table you will not feel it. On a table that also stores revisions, images, and old drafts, that sort becomes the wait on every visit.",
      },
      {
        type: "heading",
        level: 2,
        id: "query",
        text: "Write the query the page runs",
      },
      {
        type: "code",
        language: "sql",
        filename: "home-posts.sql",
        code: "select id, slug, title, published_at\nfrom posts\nwhere status = 'published'\norder by published_at desc\nlimit 12;\n",
      },
      {
        type: "paragraph",
        text: "Three facts in that statement decide the index. The filter is an equality on status. The order is published_at descending. The page only needs twelve rows. Postgres can use an index to jump to the published rows already stored in that order and stop after twelve. It cannot invent that order from an index on title.",
      },
      {
        type: "heading",
        level: 2,
        id: "plan",
        text: "Ask for the plan before you add anything",
      },
      {
        type: "paragraph",
        text: "Run the statement with explain analyze in a session that has realistic data. Look for a sequential scan paired with a sort. That pair is the sign the table is being read and then ordered in memory. After the index exists, run the same explain again. You want an index scan, or an index-only scan if the selected columns are in the index, and a much smaller actual time. Keep both plans in the pull request so the next person can see what changed.",
      },
      {
        type: "code",
        language: "sql",
        filename: "explain.sql",
        code: "explain analyze\nselect id, slug, title, published_at\nfrom posts\nwhere status = 'published'\norder by published_at desc\nlimit 12;\n",
      },
      {
        type: "heading",
        level: 2,
        id: "index",
        text: "Match the filter and the sort",
      },
      {
        type: "paragraph",
        text: "A partial index stores only the published rows, which is the set the home page cares about. Putting published_at first, in the same direction as the ORDER BY, lets Postgres walk the newest rows and stop. Include the columns the page selects if you want a chance at an index-only scan. id is enough to join back when the page needs the full row later.",
      },
      {
        type: "code",
        language: "sql",
        filename: "posts-index.sql",
        code: "create index posts_published_recent_idx\non posts (published_at desc, id)\nwhere status = 'published';\n",
      },
      {
        type: "heading",
        level: 2,
        id: "rules",
        text: "A few rules that prevent a junk drawer of indexes",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "One query, one index, until a second query shows a different plan problem.",
          "Equality columns come before the range or sort column. An index on (published_at, status) does not serve a filter on status.",
          "A partial index must use the same condition the query uses. status = 'published' in SQL and a different string in the app will miss the index.",
          "Create it with create index concurrently on a live table so writes are not blocked for the whole build. A migration runner has to allow that statement outside a transaction.",
        ],
      },
      {
        type: "paragraph",
        text: "Supabase and any other hosted Postgres accept the same SQL. Put it in a migration with a name that mentions the page, such as home_published_posts_idx. When the query changes, drop the index that no longer matches. An unused index still costs time on every insert and update of posts.",
      },
      {
        type: "note",
        title: "Measure on a copy of production shape",
        text: "A table with forty rows will look fast with or without an index. Load enough published and draft rows that a sequential scan is visible, then compare the two plans. The index is justified by that difference.",
      },
    ],
  },
  {
    slug: "rate-limit-a-public-nextjs-route",
    title: "Rate Limit a Public Next.js Route with a Sliding Window",
    description:
      "Count requests per visitor in a one-minute window, return 429 when the window is full, and store the count where every server can see it.",
    excerpt:
      "A small sliding-window limit for a public route, plus the reason an in-memory map is only a start on serverless.",
    category: "Next.js",
    date: "2026-10-14",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/rate-limit-api-route.jpg",
    tags: ["Next.js", "API", "Security", "PostgreSQL"],
    content: [
      {
        type: "paragraph",
        text: "A public form or API route will be called by people, by browsers that retry, and by scripts that do not read your about page. A rate limit gives each visitor a small budget, then asks them to wait. The useful version counts requests in a shared store, returns HTTP 429 when the budget is spent, and tells the client when it may try again.",
      },
      {
        type: "paragraph",
        text: "A sliding window is easy to explain. Keep the timestamps of recent hits for a key. A hit is allowed when fewer than N of those timestamps fall inside the last minute. Old timestamps fall out of the window on their own, so a visitor who waited is not punished for traffic from an hour ago.",
      },
      {
        type: "heading",
        level: 2,
        id: "memory",
        text: "An in-memory window for one Node process",
      },
      {
        type: "paragraph",
        text: "On a single long-running server, a Map is enough to learn the shape. The key is something stable for the visitor, such as the route plus the client address. Trim stamps older than the window, refuse the call when the list is already at the limit, otherwise record now.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/rate-limit.ts",
        code: "const hits = new Map<string, number[]>();\n\nexport function allow(key: string, limit = 5, windowMs = 60_000) {\n  const now = Date.now();\n  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);\n  if (recent.length >= limit) {\n    hits.set(key, recent);\n    return false;\n  }\n  recent.push(now);\n  hits.set(key, recent);\n  return true;\n}\n",
      },
      {
        type: "paragraph",
        text: "That Map lives in one process. A platform that starts many short-lived server instances, including Vercel, gives each instance its own Map. A script that spreads calls across instances will see a fresh budget every time. Use the memory version in local development and on a single Node server. For a public production route, store the stamps where every instance reads the same rows.",
      },
      {
        type: "heading",
        level: 2,
        id: "shared",
        text: "Store the window in Postgres",
      },
      {
        type: "paragraph",
        text: "A small table of events is enough. The bucket is a string you choose, such as contact: plus a client key. Count the rows newer than one minute. If the count is under the limit, insert one row and continue. If it is not, return 429 and skip the insert so a refusal does not extend the lockout by itself. You can delete rows older than a day from a scheduled query so the table stays small.",
      },
      {
        type: "code",
        language: "sql",
        filename: "rate-events.sql",
        code: "create table rate_events (\n  id bigint generated always as identity primary key,\n  bucket text not null,\n  created_at timestamptz not null default now()\n);\n\ncreate index rate_events_bucket_created_idx\non rate_events (bucket, created_at desc);\n",
      },
      {
        type: "code",
        language: "sql",
        filename: "count-window.sql",
        code: "select count(*)::int as hits\nfrom rate_events\nwhere bucket = $1\n  and created_at > now() - interval '1 minute';\n",
      },
      {
        type: "heading",
        level: 2,
        id: "route",
        text: "Answer 429 from the route handler",
      },
      {
        type: "paragraph",
        text: "Read the client address from the platform header, take the first value, and build the bucket. When the window is full, respond with JSON and a Retry-After header set to the window in seconds. Do the limit check before you send email, call a model, or write the visitor's message. The expensive work is what you are protecting.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/contact/route.ts",
        code: "export async function POST(request: Request) {\n  const ip = request.headers.get(\"x-forwarded-for\")?.split(\",\")[0]?.trim() || \"local\";\n  const allowed = await allowInDatabase(`contact:${ip}`);\n  if (!allowed) {\n    return Response.json(\n      { error: \"Too many messages. Try again in a minute.\" },\n      { status: 429, headers: { \"Retry-After\": \"60\" } },\n    );\n  }\n  return Response.json({ ok: true });\n}\n",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Two requests can both read a count under the limit and both insert. For a contact form, that race is acceptable. A stricter counter uses a single SQL statement that inserts only when the count is still under the limit.",
          "Many people can share one address through a network. A limit of five per minute is polite for a form and harsh if you set it to one.",
          "The address header is a hint supplied by your host. Use the header your platform documents, and keep secrets out of the bucket name.",
          "Log the 429 without logging the message body. You want to see abuse, and you do not want a second copy of someone's private note.",
        ],
      },
      {
        type: "note",
        title: "A limit is a courtesy and a brake",
        text: "It slows repeated calls. It does not prove the caller is a person. Pair it with the validation you already run on the body, and with a honeypot or similar quiet check if the form is anonymous.",
      },
    ],
  },
  {
    slug: "github-actions-check-for-nextjs",
    title: "Run a Next.js Typecheck and Build on Every Pull Request",
    description:
      "Add a GitHub Actions workflow that installs dependencies, typechecks, and builds a Next.js app before a branch is merged.",
    excerpt:
      "A small GitHub Actions workflow that fails the pull request when TypeScript or the Next.js build fails.",
    category: "Git",
    date: "2026-10-14",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/github-actions-nextjs.jpg",
    tags: ["GitHub Actions", "Next.js", "CI", "TypeScript"],
    content: [
      {
        type: "paragraph",
        text: "A pull request should fail in public when the project no longer typechecks or no longer builds. That check belongs in the repository, in a workflow file, so every branch runs the same steps on a clean machine. Your laptop already has node_modules, a warm cache, and a .env.local the CI runner will not have. The runner is the honest test.",
      },
      {
        type: "paragraph",
        text: "Keep the first workflow boring. Check out the code, install from the lockfile, run the TypeScript compiler with no emit, then run the Next.js build. Add tests on the day you have tests. A workflow that tries to lint, test, scan, and deploy on the first afternoon usually fails for a reason nobody can see, and people start ignoring it.",
      },
      {
        type: "heading",
        level: 2,
        id: "file",
        text: "Put the workflow in the repo",
      },
      {
        type: "paragraph",
        text: "GitHub reads workflow files from .github/workflows. This one runs on pull requests and on pushes to main. The Node version should be the major version you deploy with. npm ci installs exactly the lockfile, which is what you want in CI. A plain npm install can quietly change versions.",
      },
      {
        type: "code",
        language: "yaml",
        filename: ".github/workflows/check.yml",
        code: "name: check\n\non:\n  pull_request:\n  push:\n    branches: [main]\n\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n          cache: npm\n      - run: npm ci\n      - run: npx tsc --noEmit\n      - run: npm run build\n",
      },
      {
        type: "heading",
        level: 2,
        id: "build",
        text: "Let the build see only public config",
      },
      {
        type: "paragraph",
        text: "next build will execute server code that reads environment variables at build time if your pages do that. Give CI the variables that are required to compile, and none of the production secrets. A site URL used for canonical links can be a repository variable. A database password and a mail API key should stay in production. If a page fetches private data during the build, change that page to fetch on request, or the check cannot pass on a clean runner.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Run npm run build locally with .env.local renamed aside. Any crash you see there is the crash CI will see.",
          "Commit package-lock.json. npm ci refuses to run without it.",
          "Set the workflow Node version to the major version in production.",
          "Open a pull request that imports a missing type and confirm the check goes red.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "branch",
        text: "Require the check before merge",
      },
      {
        type: "paragraph",
        text: "A green workflow that nobody is required to wait for is a suggestion. In the repository settings, add a branch rule for main that requires the check job. Name it the way it appears on the pull request, which is the job name under the workflow name. After that, merge stays disabled until build has passed on the latest commit.",
      },
      {
        type: "paragraph",
        text: "Cache the npm directory, which setup-node does when cache is npm, and leave Next.js build cache alone until the workflow is slow enough to care. A five-minute check on a small blog is a fair price. If install time dominates, the lockfile and the cache are the levers. If the build dominates, look at how much work the static generation does, not at a second CI provider.",
      },
      {
        type: "heading",
        level: 2,
        id: "fail",
        text: "Read the first failing step",
      },
      {
        type: "paragraph",
        text: "When the run fails, open the log of the earliest red step. A type error belongs to tsc. A missing module, a bad import, or a page that threw during static generation belongs to the build. Fix that error in a new commit on the same branch. The workflow runs again. Avoid rerunning a failed job without a code change when the log already names the file.",
      },
      {
        type: "note",
        title: "CI checks the repo, deploy still has its own step",
        text: "This workflow proves the project builds from a clean checkout. Production deploy can stay the command you already trust. Wire deploy into the workflow only after the check has been green for a while and the production secrets are stored as encrypted actions secrets, not in the yaml file.",
      },
    ],
  },
  {
    slug: "stop-the-dark-theme-flash",
    title: "Stop the White Flash Before a Dark Theme Paints",
    description:
      "Set the dark class before the page paints, keep form controls in the same color scheme, and avoid a light frame on every load.",
    excerpt:
      "How to apply a dark theme before first paint so readers never see a white flash.",
    category: "CSS",
    date: "2026-10-14",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/dark-theme-no-flash.jpg",
    tags: ["CSS", "Next.js", "Theme", "Accessibility"],
    content: [
      {
        type: "paragraph",
        text: "A dark site that flashes white is applying the theme too late. The browser paints the default background, React hydrates, and only then does your effect add a dark class. That gap is one frame on a fast machine and a hard blink on a phone. The class has to be on the document element before the first paint.",
      },
      {
        type: "paragraph",
        text: "There are two honest setups. A site that is always dark can put the class in the server HTML and stop there. A site that remembers a visitor's choice has to read that choice in a tiny blocking script, still before paint, because the server does not know what this browser saved last time.",
      },
      {
        type: "heading",
        level: 2,
        id: "always",
        text: "A dark-only site is a class on html",
      },
      {
        type: "paragraph",
        text: "If you do not offer a light theme, render class=\"dark\" from the root layout and set color-scheme so native controls match. Form fields, scrollbars, and the canvas behind the page then start dark. No script, no localStorage, no flash. This is the right design for a publication that has chosen one look.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "app/layout.tsx",
        code: "export default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"en\" className=\"dark\">\n      <body>{children}</body>\n    </html>\n  );\n}\n",
      },
      {
        type: "code",
        language: "css",
        filename: "app/globals.css",
        code: ":root {\n  color-scheme: dark;\n  background: #0b0d12;\n  color: #f4f1ea;\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "choice",
        text: "A saved choice needs a blocking script",
      },
      {
        type: "paragraph",
        text: "When a toggle exists, the visitor's last choice lives in localStorage under a key you pick, such as theme. The server render can default to dark. A short script then corrects the class if this browser saved light. It has to run as classic blocking JavaScript in the document, before the body content paints. An effect that runs after hydration is what causes the flash you are trying to remove.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "app/layout.tsx",
        code: "<html lang=\"en\" className=\"dark\" suppressHydrationWarning>\n  <head>\n    <script\n      dangerouslySetInnerHTML={{\n        __html: `(function(){try{var t=localStorage.getItem(\"theme\");var dark=t?t===\"dark\":true;document.documentElement.classList.toggle(\"dark\",dark);document.documentElement.style.colorScheme=dark?\"dark\":\"light\";}catch(e){}})();`,\n      }}\n    />\n  </head>\n  <body>{children}</body>\n</html>\n",
      },
      {
        type: "paragraph",
        text: "suppressHydrationWarning on html is there because the script may change the class before React hydrates. React would otherwise complain that the server HTML and the client DOM disagree. The warning is suppressed on that element only. The rest of the tree should still match.",
      },
      {
        type: "heading",
        level: 2,
        id: "toggle",
        text: "Write the choice when the visitor toggles",
      },
      {
        type: "paragraph",
        text: "The toggle button updates the class and writes the same key the script reads. Next load, the script applies it before paint. Use a button, not a div, and tell assistive tech the current state with aria-pressed.",
      },
      {
        type: "code",
        language: "ts",
        filename: "theme.ts",
        code: "export function setTheme(theme: \"dark\" | \"light\") {\n  document.documentElement.classList.toggle(\"dark\", theme === \"dark\");\n  document.documentElement.style.colorScheme = theme;\n  localStorage.setItem(\"theme\", theme);\n}\n",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Default the script to dark if the key is missing, when dark is the site default. Reading prefers-color-scheme is the other valid default. Pick one and use it in both the script and the server class.",
          "Keep the script tiny. A framework bundled into that script delays the paint you are trying to protect.",
          "Set background on html or body in CSS, not only on a wrapper div. The flash is often the document background, not your card.",
          "Check with the network slowed and cache disabled. The blink shows up when CSS arrives late and the document color is still the browser default.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "contrast",
        text: "Dark still needs readable contrast",
      },
      {
        type: "paragraph",
        text: "A navy page with gray body text looks sophisticated in a screenshot and fails a reader in daylight on a phone. Pick a text color that stays clearly lighter than the background, and a muted color that is still readable for secondary lines. Links need a visible underline or another cue besides color. The theme script can be perfect and the page can still be hard to read if the palette is a set of near-black grays.",
      },
      {
        type: "note",
        title: "Prefer the simple setup",
        text: "If nobody has asked for a light theme, ship the class on the server and skip the script. A toggle is worth the script on the day you add the toggle, not before.",
      },
    ],
  },
];
