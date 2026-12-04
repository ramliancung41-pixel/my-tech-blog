import type { Post } from "../posts";

export const webGuides: Post[] = [
  {
    slug: "build-deploy-free-nextjs-blog-2026",
    title: "How to Build and Deploy a Fast, SEO-Ready Next.js Blog for Free in 2026",
    description:
      "A step-by-step technical guide to structuring, optimizing, and deploying a fast, SEO-ready Next.js blog on Vercel's free tier without hitting storage or serverless limits.",
    excerpt:
      "A step-by-step technical guide to structuring, optimizing, and deploying a fast, SEO-ready Next.js blog on Vercel's free tier without hitting storage or serverless limits.",
    category: "Next.js",
    date: "2026-12-05",
    readingMinutes: 11,
    featured: true,
    author: "CodeAndBuild",
    coverImage: "/images/nextjs-jsonld-seo.jpg",
    coverAlt: "Next.js blog project open on a laptop with SEO and deploy checklist notes",
    tags: ["Next.js", "SEO", "Vercel", "AdSense", "SSG", "Free"],
    content: [
      {
        type: "paragraph",
        text: "A free Next.js blog on Vercel can feel instant and still pass AdSense and Search Console checks — if you keep the architecture light. The failure mode is the opposite: large Blob uploads, blocking API routes, missing policy pages, and a sitemap that never gets submitted. This guide is the path CodeAndBuild uses: Markdown or typed content at build time, static HTML at the edge, and deploy steps that stay inside Hobby limits.",
      },
      {
        type: "paragraph",
        text: "Follow the five steps in order. By the end you will have a publish checklist you can reuse for every new guide.",
      },
      {
        type: "heading",
        level: 2,
        id: "step-1",
        text: "Step 1: Choose a Lightweight Content Architecture",
      },
      {
        type: "paragraph",
        text: "Store posts as files in the repo — Markdown/MDX, or typed content modules that compile into the same shape. Prefer Static Site Generation (SSG) for article URLs so Vercel can cache HTML at the edge. Avoid pulling a CMS or Blob `list()` on every request; that burns quotas and slows first paint.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Markdown/MDX or typed guides in git** — versioned, reviewable, free to host.",
          "**SSG with `generateStaticParams`** — prebuild `/blog/[slug]` at deploy time.",
          "**Lightweight caching** — tag-based revalidation for admin posts; `revalidate = false` for built-in guides until you publish.",
          "**Optimized assets in `/public`** — local images under `/public/images` with `next/image` AVIF/WebP output. Paste external https URLs when you must; do not upload binaries to Vercel Blob on Hobby.",
        ],
      },
      {
        type: "code",
        language: "ts",
        filename: "app/blog/[slug]/page.tsx",
        code: `export const dynamic = "force-static";
export const revalidate = false;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}
`,
      },
      {
        type: "note",
        title: "Why this stays free",
        text: "Static HTML and files in git do not consume Blob Advanced Operations or long-running serverless compute. Your bill stays near zero while pages stay fast on weak mobile networks.",
      },
      {
        type: "heading",
        level: 2,
        id: "step-2",
        text: "Step 2: Structure Your Next.js Project for SEO and AdSense Readiness",
      },
      {
        type: "paragraph",
        text: "Search engines and AdSense both expect a complete site, not only article pages. Build the navigation and legal surfaces before you scale traffic.",
      },
      {
        type: "heading",
        level: 3,
        id: "nav-routes",
        text: "Core navigation routes",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "`/` — home with latest guides",
          "`/blog` — full index",
          "`/blog/[slug]` — article pages",
          "`/about`, `/contact`, `/services` — trust pages",
          "`/privacy-policy`, `/terms` — required for AdSense",
        ],
      },
      {
        type: "heading",
        level: 3,
        id: "metadata",
        text: "Metadata API and Open Graph",
      },
      {
        type: "paragraph",
        text: "Use the Next.js Metadata API on every route: unique `title`, `description`, `alternates.canonical`, and Open Graph fields. Article pages should also emit `BlogPosting` JSON-LD that matches the visible title, date, and URL.",
      },
      {
        type: "code",
        language: "ts",
        filename: "generateMetadata excerpt",
        code: `export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  if (!post) return { title: "Guide not found" };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: \`/blog/\${post.slug}\` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: \`/blog/\${post.slug}\`,
      publishedTime: post.date,
    },
  };
}
`,
      },
      {
        type: "heading",
        level: 3,
        id: "sitemap-robots",
        text: "sitemap.xml and robots.txt",
      },
      {
        type: "paragraph",
        text: "Add `app/sitemap.ts` that lists home, blog index, every post, topics, and policy pages. Point `app/robots.ts` at that sitemap. After deploy, open `/sitemap.xml` and `/robots.txt` in the browser and confirm they return 200.",
      },
      {
        type: "heading",
        level: 3,
        id: "adsense-files",
        text: "ads.txt and Privacy Policy",
      },
      {
        type: "paragraph",
        text: "Serve `public/ads.txt` as plain text with your publisher line. Link Privacy Policy and Terms from the footer on every page. Install the AdSense script only after those pages exist and the site has original, useful content.",
      },
      {
        type: "code",
        language: "text",
        filename: "public/ads.txt",
        code: "google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\n",
      },
      {
        type: "heading",
        level: 2,
        id: "step-3",
        text: "Step 3: Prevent Serverless Timeouts and Quota Bottlenecks",
      },
      {
        type: "paragraph",
        text: "Hobby functions are short-lived. Anything that waits on AI image or video generation inside one HTTP request will time out and invite retries that burn quota.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Keep API routes fast** — validate input, enqueue work, return quickly.",
          "**Use start-and-poll for long AI tasks** — submit a job, store an id, let the client poll status until a result URL exists.",
          "**Set Cache-Control on static surfaces** — blog HTML can use long `s-maxage` with `stale-while-revalidate`; media can be immutable.",
          "**Skip expensive storage APIs on render** — no Blob `list()`/`head()` in page loaders; prefer URLs and `/public` files.",
        ],
      },
      {
        type: "code",
        language: "ts",
        filename: "cache-control example",
        code: `// next.config.ts headers for blog HTML
{
  source: "/blog/:slug*",
  headers: [
    {
      key: "Cache-Control",
      value: "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  ],
}
`,
      },
      {
        type: "note",
        title: "Related reading",
        text: "For App Router cache tags and revalidation patterns, see [cache tags and revalidate](/blog/nextjs-cache-tags-and-revalidate).",
      },
      {
        type: "heading",
        level: 2,
        id: "step-4",
        text: "Step 4: Connect GitHub and Deploy to Vercel",
      },
      {
        type: "steps",
        items: [
          {
            title: "Create a Git repository",
            text: "Push the Next.js project to GitHub. Commit content files with the code so every deploy ships the latest guides.",
          },
          {
            title: "Import the project in Vercel",
            text: "Select the repo, framework preset Next.js, and confirm the Production Branch is `master` or `main` — whichever you actually push.",
          },
          {
            title: "Set environment variables",
            text: "Add only what production needs (site URL, Redis if used). Do not add Blob tokens you are not using.",
          },
          {
            title: "Attach a custom domain",
            text: "In Vercel Domains, add `example.com` and `www`. Create the DNS records Vercel shows (usually A/CNAME). Wait for SSL to become Active.",
          },
          {
            title: "Confirm the alias",
            text: "After deploy, open the custom domain. If an older deployment is still aliased, point the domain at the latest production deployment.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "step-5",
        text: "Step 5: Submit Your Site to Google Search Console",
      },
      {
        type: "steps",
        items: [
          {
            title: "Verify ownership",
            text: "Prefer DNS verification for the whole domain, or add the HTML meta tag Next.js can emit from root `metadata.verification.google`.",
          },
          {
            title: "Submit sitemap.xml",
            text: "In Search Console → Sitemaps, submit `https://your-domain/sitemap.xml`. Fix any reported errors before requesting more indexing.",
          },
          {
            title: "URL Inspection",
            text: "Inspect the homepage and a few key guides. Request indexing for new cornerstone URLs after each major publish.",
          },
          {
            title: "Watch Coverage",
            text: "Check that article URLs are indexed as Submitted and indexed, not Soft 404 or Redirect error.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "checklist",
        text: "Final Checklist Before Hitting Publish",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "New post uses the same content schema as existing guides (slug, title, description, date, category, tags, body blocks).",
          "`npm run build` completes with zero errors and the new slug appears under `/blog/[slug]`.",
          "Canonical URL, Open Graph, and JSON-LD match the visible title and date.",
          "`/sitemap.xml` lists the new post; `/robots.txt` points at the sitemap.",
          "`/ads.txt`, Privacy Policy, and Terms return 200 and are linked in the footer.",
          "No Blob upload/list calls on page render; images are `/public` or https URLs.",
          "API routes used by the blog return quickly; long AI jobs use start-and-poll.",
          "Production branch on Vercel matches the branch you push; custom domain serves the latest deploy.",
          "Search Console sitemap is submitted; cornerstone URLs inspected after go-live.",
          "Article is practical: clear H2/H3 steps, copy-paste snippets, and enough original prose for AdSense quality.",
        ],
      },
      {
        type: "paragraph",
        text: "Ship the checklist once, then reuse it. A free Next.js blog stays fast when content is static, legal pages are complete, and deploy is boring — GitHub push, Vercel build, Search Console update. That is the operating system behind CodeAndBuild.",
      },
    ],
  },
  {
    slug: "nextjs-cache-tags-and-revalidate",
    title: "How to Cache and Revalidate Data in the Next.js App Router",
    description:
      "Tag fetches, choose a lifetime, and revalidate one slice of a Next.js App Router site when content changes.",
    excerpt:
      "A practical cache model for the App Router: tags, lifetimes, and the smallest revalidate that still shows fresh content.",
    category: "Next.js",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/nextjs-cache-revalidate.jpg",
    tags: ["Next.js", "Caching", "App Router", "Performance"],
    content: [
      {
        type: "paragraph",
        text: "A Next.js App Router page can be fast and still be wrong. The framework is allowed to reuse a rendered result, a fetch response, and a full route until you tell it that a particular slice of data changed. Teams that treat caching as an on/off switch either ship a slow site or ship a site that keeps yesterday's headline. The useful model is smaller: every expensive read gets a tag, every tag has an owner, and a write revalidates only the tags it actually changed.",
      },
      {
        type: "paragraph",
        text: "This guide uses the patterns that are stable on Next.js 15 and Next.js 16: fetch options with a tag, revalidateTag and revalidatePath from a Server Action, and a deliberate choice between time-based and on-demand freshness. The examples are for a tech blog or a small product dashboard. They are not a cache for authenticated user data. Personalized pages should stay dynamic.",
      },
      {
        type: "heading",
        level: 2,
        id: "three-layers",
        text: "Three layers, three decisions",
      },
      {
        type: "paragraph",
        text: "The first layer is the data read. A fetch to your own CMS, or a call you wrap so it can be tagged, is the unit you will invalidate later. The second layer is the route. A page at /blog/my-post is HTML that included that data at render time. The third layer is the client router cache, which can keep a previously visited page on the user's machine for a short time even after the server has a new version. If you only clear one layer, the bug report will say the editor saved the post and the public page did not move.",
      },
      {
        type: "table",
        headers: ["Layer", "What it stores", "How you refresh it"],
        rows: [
          ["Tagged fetch", "The JSON or row you read", "revalidateTag(\"posts\")"],
          ["Full route", "The rendered page for one URL", "revalidatePath(\"/blog/my-post\")"],
          ["Time-based", "Anything older than N seconds", "revalidate: 3600 on the fetch or the page"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "tag-the-read",
        text: "Tag the read",
      },
      {
        type: "paragraph",
        text: "Give shared content a stable tag and give a single record a second, more specific tag. The list page and the sitemap can share posts. The article page can also carry post:slug so a title change does not have to rebuild every guide. Tags are strings you invent. They are only useful if the write path uses the same strings the read path used.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/posts-api.ts",
        code: "export async function getPublishedPosts() {\n  const response = await fetch(\"https://cms.example.com/posts\", {\n    next: { tags: [\"posts\"], revalidate: 3600 },\n  });\n\n  if (!response.ok) {\n    throw new Error(\"Post list failed\");\n  }\n\n  return response.json();\n}\n",
      },
      {
        type: "paragraph",
        text: "The revalidate value is a backstop, not the product requirement. Sixty minutes means a failed webhook cannot leave the site stale forever. The tag is how you get a publish onto the site in seconds. If the CMS is down, throw. Caching an error response is how a five-minute outage becomes a day of empty pages.",
      },
      {
        type: "heading",
        level: 2,
        id: "invalidate",
        text: "Invalidate from the write",
      },
      {
        type: "paragraph",
        text: "Revalidation belongs next to the mutation. A Server Action that updates a post should revalidate the list tag and the path of that post after the database write commits. Doing it in a useEffect on the client races the navigation and can run twice. Doing it in a cron that revalidates everything hides which write was responsible.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/editor/actions.ts",
        code: "\"use server\";\n\nimport { revalidatePath, revalidateTag } from \"next/cache\";\n\nexport async function publishPost(slug: string) {\n  await savePublishedPost(slug);\n  revalidateTag(\"posts\");\n  revalidatePath(\"/blog/\" + slug);\n  revalidatePath(\"/\");\n}\n\ndeclare function savePublishedPost(slug: string): Promise<void>;\n",
      },
      {
        type: "steps",
        items: [
          {
            title: "Name tags before you write the page",
            text: "Write down the tags a reader-facing page depends on. posts for the index, post:slug for one article, and nothing for a page that is unique per user.",
          },
          {
            title: "Put the same tags on the read",
            text: "Pass them in next.tags. Add a revalidate number so a missed webhook still expires.",
          },
          {
            title: "Revalidate after the commit",
            text: "Call revalidateTag and revalidatePath only after the save succeeds. A failed save must not wipe a good cache.",
          },
          {
            title: "Check both URLs",
            text: "Open the article and the homepage in a private window. The editor's own browser is the worst place to judge freshness because of the client router cache.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "mistakes",
        text: "Mistakes that look like framework bugs",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Tagging a fetch and then calling revalidatePath only. The page can render again with the old fetch payload still in the data cache.",
          "Using a tag that includes a timestamp. Nothing you write later will match it, so the cache never clears.",
          "Caching a request that sends a cookie or an Authorization header. You will leak one user's data into another user's page, or you will disable the cache without noticing.",
          "Revalidating / and forgetting /sitemap.xml. Search engines will keep the old lastmod until that route expires on its own.",
        ],
      },
      {
        type: "paragraph",
        text: "Authenticated dashboards should opt out. Export a dynamic segment, read cookies inside the render, or fetch with cache: \"no-store\" for that one call. The rest of the marketing site can stay static. Mixing the two in one fetch helper is how a billing page gets cached under the first user who opened it.",
      },
      {
        type: "heading",
        level: 2,
        id: "choose",
        text: "Choose the smallest fresh-enough window",
      },
      {
        type: "paragraph",
        text: "A changelog can wait an hour. A status page cannot. A blog post should update when an editor presses publish, and it should also expire overnight in case the webhook was lost. Write that requirement next to the tag. When someone later asks why the homepage is slow, you can point at the one untagged fetch instead of turning caching off for the whole app.",
      },
      {
        type: "note",
        title: "Scope",
        text: "These samples belong in the app that owns the data. This publication does not run a CMS write path. Confirm tag names against the Next.js version you deploy, and keep secrets in server-only environment variables.",
      },
    ],
  },
  {
    slug: "react-19-use-action-state-forms",
    title: "React 19 Forms with useActionState and Server Actions",
    description:
      "Build a React 19 form that submits to a Server Action, shows field errors, and disables the button while the action is pending.",
    excerpt:
      "How useActionState, a Server Action, and the pending flag replace a pile of useState in a React 19 form.",
    category: "React",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/react-19-form-actions.jpg",
    tags: ["React", "Forms", "Server Actions", "Next.js"],
    content: [
      {
        type: "paragraph",
        text: "Most form bugs are state bugs. The button stays enabled during the request, the error from the previous submit flashes under the new one, and a double click creates two rows. React 19 gives you a smaller loop. The form posts to an action. The action returns the next state. useActionState holds that state, and a pending flag tells the button to wait. You stop mirroring the network in five separate useState calls.",
      },
      {
        type: "paragraph",
        text: "This pattern fits the Next.js App Router because Server Actions already run on the server with the user's cookies. It also fits a client form that needs field-level errors. The action stays a plain async function that returns data. The component stays a view of that data. Validation still belongs in the action, not only in the browser, because a client check is a convenience and a server check is the boundary.",
      },
      {
        type: "heading",
        level: 2,
        id: "shape",
        text: "The state the action returns",
      },
      {
        type: "paragraph",
        text: "Decide the shape before you write JSX. A useful result has three fields: a status, a message a human can read, and a map of field errors keyed by input name. Avoid throwing for ordinary validation. A thrown error becomes an error boundary and the user loses what they typed. Reserve throws for programmer mistakes and unexpected outages.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/form-state.ts",
        code: "export type FormState = {\n  status: \"idle\" | \"error\" | \"success\";\n  message: string;\n  fieldErrors: Record<string, string>;\n};\n\nexport const idleState: FormState = {\n  status: \"idle\",\n  message: \"\",\n  fieldErrors: {},\n};\n",
      },
      {
        type: "heading",
        level: 2,
        id: "action",
        text: "A Server Action that returns that state",
      },
      {
        type: "paragraph",
        text: "The first argument to the action used with useActionState is the previous state. The second is the FormData from the submit. Read fields with formData.get, reject anything that is not a string, and return a new state object. Do not mutate the previous state. React compares the result you return.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/feedback/actions.ts",
        code: "\"use server\";\n\nimport { idleState, type FormState } from \"@/lib/form-state\";\n\nexport async function sendFeedback(\n  _previous: FormState,\n  formData: FormData,\n): Promise<FormState> {\n  const email = formData.get(\"email\");\n  const message = formData.get(\"message\");\n\n  if (typeof email !== \"string\" || !email.includes(\"@\")) {\n    return {\n      status: \"error\",\n      message: \"Check the highlighted fields.\",\n      fieldErrors: { email: \"Enter a valid email.\" },\n    };\n  }\n\n  if (typeof message !== \"string\" || message.trim().length < 20) {\n    return {\n      status: \"error\",\n      message: \"Check the highlighted fields.\",\n      fieldErrors: { message: \"Use at least 20 characters.\" },\n    };\n  }\n\n  await saveFeedback({ email, message: message.trim() });\n  return { ...idleState, status: \"success\", message: \"Received.\" };\n}\n\ndeclare function saveFeedback(input: {\n  email: string;\n  message: string;\n}): Promise<void>;\n",
      },
      {
        type: "heading",
        level: 2,
        id: "component",
        text: "Wire the form",
      },
      {
        type: "paragraph",
        text: "useActionState takes the action and the idle state. It returns the latest state, a form action to pass to the form, and a pending boolean. Put the form action on the form element. Disable the submit button while pending is true. Render field errors next to the inputs they belong to, and render the status message once above the button so a screen reader has a single place to look.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "components/FeedbackForm.tsx",
        code: "\"use client\";\n\nimport { useActionState } from \"react\";\nimport { sendFeedback } from \"@/app/feedback/actions\";\nimport { idleState } from \"@/lib/form-state\";\n\nexport function FeedbackForm() {\n  const [state, formAction, pending] = useActionState(sendFeedback, idleState);\n\n  return (\n    <form action={formAction}>\n      <label htmlFor=\"email\">Email</label>\n      <input id=\"email\" name=\"email\" type=\"email\" required />\n      {state.fieldErrors.email ? <p>{state.fieldErrors.email}</p> : null}\n\n      <label htmlFor=\"message\">Message</label>\n      <textarea id=\"message\" name=\"message\" required />\n      {state.fieldErrors.message ? <p>{state.fieldErrors.message}</p> : null}\n\n      <button type=\"submit\" disabled={pending}>\n        {pending ? \"Sending\" : \"Send\"}\n      </button>\n      {state.message ? <p>{state.message}</p> : null}\n    </form>\n  );\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "pending",
        text: "What pending is for",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Disable the submit control so a double click cannot enqueue two writes.",
          "Leave the fields editable unless the action is destructive. People fix typos while they wait.",
          "Do not clear the form until status is success. Clearing on pending throws away the draft if the action fails.",
          "Keep the success message in state. A toast that unmounts with the form is easy to miss.",
        ],
      },
      {
        type: "paragraph",
        text: "Progressive enhancement still works if the form has an action. With JavaScript, React intercepts the submit and calls the action without a full navigation. Without JavaScript, the browser posts the form. If you need both, keep inputs named and avoid storing the only copy of the draft in client state. The FormData on the server is the source of truth.",
      },
      {
        type: "heading",
        level: 2,
        id: "limits",
        text: "Where this pattern stops",
      },
      {
        type: "paragraph",
        text: "useActionState is a poor fit for a multi-step wizard that must survive a refresh, and it is a poor fit for a form that uploads hundreds of megabytes. Use it for the forms you already rebuild with useState: contact, settings, comments, and admin edits. When the action starts calling third-party APIs, return a generic message to the user and log the provider error on the server. A raw provider payload in fieldErrors is both a leak and a layout bug.",
      },
      {
        type: "note",
        title: "React 19",
        text: "useActionState ships with React 19. On this site the contact form posts to a route handler instead, because mail delivery depends on environment variables. Copy the pattern into an app that already has a Server Action runtime.",
      },
    ],
  },
  {
    slug: "supabase-row-level-security-multi-tenant",
    title: "Supabase Row Level Security for a Multi-Tenant App",
    description:
      "Turn on RLS, scope every row to the signed-in user or their team, and test the policies with the anon key.",
    excerpt:
      "A row-level security layout for Supabase so one tenant cannot read another tenant's rows, even with the anon key.",
    category: "Supabase",
    date: "2026-10-11",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/supabase-rls-policies.jpg",
    tags: ["Supabase", "Postgres", "Security", "Auth"],
    content: [
      {
        type: "paragraph",
        text: "Supabase gives the browser a key on purpose. The anon key is not a secret, and anyone can call your project with it. The thing that keeps one customer out of another customer's rows is Row Level Security in Postgres. If RLS is off, the anon key can read the table. If RLS is on and you forgot a policy, the table looks empty. Both failures are quiet, which is why teams notice them in production.",
      },
      {
        type: "paragraph",
        text: "This guide sets up a small multi-tenant shape: a profile, a team, a membership, and a notes table that belongs to a team. Policies use auth.uid(), which Supabase fills from the JSON Web Token on the request. The service-role key bypasses RLS. It stays on the server. The browser client uses the anon key and the user's session.",
      },
      {
        type: "heading",
        level: 2,
        id: "tables",
        text: "Tables that can express ownership",
      },
      {
        type: "paragraph",
        text: "A policy can only filter on columns that exist. Add user_id or team_id at insert time and never trust the client to pick a different owner later. For a team product, membership is its own table. A note does not store an array of user ids. It stores a team id, and a policy checks that the current user has a membership row for that team.",
      },
      {
        type: "code",
        language: "sql",
        filename: "supabase/notes.sql",
        code: "create table public.notes (\n  id uuid primary key default gen_random_uuid(),\n  team_id uuid not null references public.teams (id),\n  author_id uuid not null references auth.users (id),\n  body text not null,\n  created_at timestamptz not null default now()\n);\n\nalter table public.notes enable row level security;\n",
      },
      {
        type: "heading",
        level: 2,
        id: "policies",
        text: "One policy per command",
      },
      {
        type: "paragraph",
        text: "Postgres checks SELECT with USING, and INSERT with WITH CHECK. An UPDATE needs both: the row you can see, and the row you are allowed to write. Splitting them stops a member from moving a note to a team they do not belong to by changing team_id in the update payload.",
      },
      {
        type: "code",
        language: "sql",
        filename: "supabase/notes-policies.sql",
        code: "create policy \"members read notes\"\non public.notes\nfor select\nusing (\n  exists (\n    select 1 from public.memberships m\n    where m.team_id = notes.team_id\n      and m.user_id = auth.uid()\n  )\n);\n\ncreate policy \"members insert notes\"\non public.notes\nfor insert\nwith check (\n  author_id = auth.uid()\n  and exists (\n    select 1 from public.memberships m\n    where m.team_id = notes.team_id\n      and m.user_id = auth.uid()\n  )\n);\n",
      },
      {
        type: "paragraph",
        text: "Memberships need their own policies, or the exists() check above can recurse into a table nobody can read. A simple version lets a user select membership rows where user_id equals auth.uid(). Admins who must list every member of a team need a second policy that checks a role column. Write that policy on purpose. Do not disable RLS on memberships to make the join work.",
      },
      {
        type: "heading",
        level: 2,
        id: "test",
        text: "Test with the anon key, not the SQL editor",
      },
      {
        type: "paragraph",
        text: "The SQL editor in the dashboard usually runs as a privileged role. A query that returns every note there proves nothing about your app. Sign in as two users in two browsers, or use the Supabase client with each user's access token, and try to read the other team's id. You want an empty list or an error, never the other team's body.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Create two users and two teams",
            text: "Put user A only on team A. Put user B only on team B. Insert one note on each team using the service role or a seed script.",
          },
          {
            title: "Read as user A",
            text: "Select from notes with A's session. You should see team A's note and not team B's note.",
          },
          {
            title: "Insert as user A into team B",
            text: "The insert should fail the WITH CHECK. If it succeeds, the policy is looking at the wrong column.",
          },
          {
            title: "Repeat after every policy edit",
            text: "A new column or a new role is a new test. Keep the two-user script next to the migration.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "service-role",
        text: "Where the service role is allowed",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Webhooks that have already verified a signature, such as a billing provider telling you a subscription changed.",
          "A nightly job that deletes data for a closed account, running in a worker you control.",
          "Migrations and seeds. Never the browser bundle, and never a NEXT_PUBLIC variable.",
        ],
      },
      {
        type: "paragraph",
        text: "If a route handler uses the service role, it must check the user itself. RLS will not help. Read the session with the anon client first, then perform the privileged write for that user id only. Passing a team id from the request body straight into a service-role query recreates the hole RLS was meant to close.",
      },
      {
        type: "heading",
        level: 2,
        id: "review",
        text: "A review checklist",
      },
      {
        type: "paragraph",
        text: "Every public table has RLS enabled. Every command you use from the client has a policy. Policies compare auth.uid() to a column, or to a membership row, and they do not use a value the user can forge. The service-role key is absent from client code. Two real users have been tested against each other's rows. That list is the difference between a demo that looks multi-tenant and a database that is.",
      },
      {
        type: "note",
        title: "Examples only",
        text: "This publication does not connect to a Supabase project. Run the SQL in your own project, and keep the service-role key on the server.",
      },
    ],
  },
  {
    slug: "validate-server-actions-with-zod",
    title: "Validate Next.js Server Actions with Zod",
    description:
      "Parse FormData with Zod on the server, return field errors, and keep invalid input out of the database.",
    excerpt:
      "A Zod schema at the Server Action boundary so bad input fails before a write, with errors the form can show.",
    category: "Next.js",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/zod-server-actions.jpg",
    tags: ["Zod", "TypeScript", "Server Actions", "Validation"],
    content: [
      {
        type: "paragraph",
        text: "FormData is a bag of strings, files, and surprises. A checkbox arrives as \"on\" or is missing. A number input arrives as text. A hidden field arrives as whatever the browser, or a script, decided to send. TypeScript does not see any of that, because the type of FormData is already FormData. The check has to happen at runtime, on the server, before you insert a row or call a provider.",
      },
      {
        type: "paragraph",
        text: "Zod is a small way to write that check once. You describe the object you wish you had received. safeParse tells you whether the real input matches. On failure you map issues to field names and return them to the form. On success the parsed value is typed, trimmed, and safe to pass to the database function. Client-side checks can stay for instant feedback. They are not this check.",
      },
      {
        type: "heading",
        level: 2,
        id: "schema",
        text: "Describe the payload, not the form",
      },
      {
        type: "paragraph",
        text: "Name fields the way the rest of the app names them, not the way a particular input is labeled. Coerce numbers only when you mean to. Reject unknown keys if the action should not accept an extra role or price the form does not show. Keep the schema next to the action so a new field has to update both.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/project-schema.ts",
        code: "import { z } from \"zod\";\n\nexport const projectSchema = z.object({\n  name: z.string().trim().min(2).max(80),\n  summary: z.string().trim().min(20).max(280),\n  budget: z.coerce.number().int().positive().max(1_000_000),\n});\n\nexport type ProjectInput = z.infer<typeof projectSchema>;\n",
      },
      {
        type: "heading",
        level: 2,
        id: "parse",
        text: "Parse on the server",
      },
      {
        type: "paragraph",
        text: "Object.fromEntries is convenient and slightly too trusting, because it keeps the last value when a name is repeated. For this kind of form that is usually what you want. If a field must be a single file, read it with formData.get and validate it separately. Do not pass the raw FormData object into a database client.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/projects/actions.ts",
        code: "\"use server\";\n\nimport { projectSchema } from \"@/lib/project-schema\";\n\nexport async function createProject(_previous: unknown, formData: FormData) {\n  const parsed = projectSchema.safeParse({\n    name: formData.get(\"name\"),\n    summary: formData.get(\"summary\"),\n    budget: formData.get(\"budget\"),\n  });\n\n  if (!parsed.success) {\n    const fieldErrors: Record<string, string> = {};\n    for (const issue of parsed.error.issues) {\n      const key = String(issue.path[0] ?? \"form\");\n      fieldErrors[key] = issue.message;\n    }\n    return { status: \"error\" as const, fieldErrors };\n  }\n\n  await insertProject(parsed.data);\n  return { status: \"success\" as const, fieldErrors: {} };\n}\n\ndeclare function insertProject(input: {\n  name: string;\n  summary: string;\n  budget: number;\n}): Promise<void>;\n",
      },
      {
        type: "paragraph",
        text: "parsed.data is the only value insertProject should accept. If a teammate later adds ownerId to the insert, it should be taken from the session, not added to the schema the browser can satisfy. Validation of shape and authorization are different steps. Zod does not know who is signed in.",
      },
      {
        type: "heading",
        level: 2,
        id: "messages",
        text: "Messages a person can fix",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Replace the default \"Invalid input\" with a sentence that names the limit, such as \"Use 2 to 80 characters.\"",
          "Map one issue per field. Showing five errors on the same input hides the first fix.",
          "Return a form-level message when the database rejects a unique name. Zod cannot know that until the insert runs.",
          "Log the raw issue list on the server if you need it. Do not send stack traces back to the browser.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "share",
        text: "Share the schema with the client carefully",
      },
      {
        type: "paragraph",
        text: "You can import the same schema in a client component to check before submit. That import must not pull server-only modules along with it. Keep the schema file free of database clients, secrets, and \"use server\". The action file imports the schema. The form imports the schema. Neither imports the other way around if you can help it.",
      },
      {
        type: "paragraph",
        text: "A client check that drifts from the server check is worse than no client check, because the user fixes the error you showed and then hits a different one. When a rule changes, change the schema and let both sides follow. If a rule is server-only, such as \"this email is not already registered,\" leave it out of the shared schema and return it as a form-level message after the lookup.",
      },
      {
        type: "heading",
        level: 2,
        id: "limits-zod",
        text: "What Zod will not do",
      },
      {
        type: "paragraph",
        text: "It will not rate-limit the action. It will not prove the user owns the row they are editing. It will not scan an uploaded file for malware. Put those checks beside the parse, in order: authenticate, authorize, parse, then write. Teams that bury authorization inside a refinement tend to skip it on the next action. A visible function named requireUser() is harder to forget than a schema someone has to remember to extend.",
      },
      {
        type: "heading",
        level: 2,
        id: "test-schema",
        text: "Test the schema with the ugly inputs",
      },
      {
        type: "paragraph",
        text: "A schema that only sees the happy path from the browser will accept a string of spaces, a budget of \"1e6\", or a second field named budget that fromEntries collapsed. Write a few cases next to the schema: missing name, name of one character, summary of exactly 20 characters, budget of 0, budget of a word, and a number with a currency symbol. safeParse should fail each of them, and the field key in the error map should be the input the user can see. Add one case that passes, and assert the parsed budget is a number rather than a string. That last assertion is the one that catches a refactor that removed z.coerce and started inserting numeric text into an integer column. Keep these cases in the same change as the schema. A validation library you cannot fail on purpose is a comment.",
      },
      {
        type: "note",
        title: "Dependency",
        text: "Install zod in the app that uses this pattern. This sample does not add the package to the blog, and it does not accept live input here.",
      },
    ],
  },
  {
    slug: "json-ld-article-markup-nextjs",
    title: "Add JSON-LD Article Markup to a Next.js Tech Blog",
    description:
      "Emit BlogPosting and BreadcrumbList JSON-LD from a Server Component so article pages describe themselves to search engines.",
    excerpt:
      "How to render BlogPosting JSON-LD from a Next.js Server Component without duplicating the visible article.",
    category: "SEO",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/nextjs-jsonld-seo.jpg",
    tags: ["SEO", "JSON-LD", "Next.js", "Metadata"],
    content: [
      {
        type: "paragraph",
        text: "Search engines read your visible page, and they also read structured data when you give them a clear description of the same page. JSON-LD is that description: a script tag whose type is application/ld+json and whose body is a BlogPosting, a BreadcrumbList, or both. It does not replace a title, a useful article, or a canonical URL. It tells a crawler which string is the headline, which URL is the page, and which image belongs to the piece.",
      },
      {
        type: "paragraph",
        text: "The data should be built on the server from the same object that renders the article. A client component that fetches a second copy will drift. If the headline in the JSON does not match the h1, you have two sources of truth and one of them is wrong. Generate both from the post record.",
      },
      {
        type: "heading",
        level: 2,
        id: "fields",
        text: "Fields worth sending",
      },
      {
        type: "paragraph",
        text: "A BlogPosting that helps is short. Include the headline, the description, the canonical URL, the dates, the language, and an image URL that returns an image. Name the author and the publisher. Add a BreadcrumbList if the visible page shows breadcrumbs, and use the same labels. Skip aggregateRating unless you actually show reviews. Invented ratings are a policy problem, not an SEO trick.",
      },
      {
        type: "table",
        headers: ["Property", "Use", "Skip when"],
        rows: [
          ["headline", "The same string as the h1", "You would have to shorten it differently"],
          ["image", "An absolute URL of the cover", "The cover is decorative or missing"],
          ["dateModified", "The date the article last changed", "You only have a publish date, then repeat datePublished"],
          ["author", "A person or organization you can stand behind", "The byline is missing on the page"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "component",
        text: "Render it from the server",
      },
      {
        type: "paragraph",
        text: "A tiny component that sets dangerouslySetInnerHTML is enough. JSON.stringify will escape angles that could break out of the script tag if you replace < with the unicode escape. Build absolute URLs with your real site origin. A relative image path is easy for a browser and ambiguous for a crawler that stores the JSON away from the page.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "components/JsonLd.tsx",
        code: "export function JsonLd({ data }: { data: unknown }) {\n  const json = JSON.stringify(data).replace(/</g, \"\\\\u003c\");\n  return (\n    <script\n      type=\"application/ld+json\"\n      dangerouslySetInnerHTML={{ __html: json }}\n    />\n  );\n}\n",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/article-jsonld.ts",
        code: "type ArticleInput = {\n  title: string;\n  description: string;\n  url: string;\n  image: string;\n  datePublished: string;\n};\n\nexport function articleJsonLd(post: ArticleInput) {\n  return {\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"BlogPosting\",\n    headline: post.title,\n    description: post.description,\n    datePublished: post.datePublished,\n    dateModified: post.datePublished,\n    mainEntityOfPage: post.url,\n    image: post.image,\n    author: { \"@type\": \"Organization\", name: \"CodeAndBuild\", url: \"https://codeandbuild.tech\" },\n    publisher: { \"@type\": \"Organization\", name: \"CodeAndBuild\", url: \"https://codeandbuild.tech\" },\n  };\n}\n",
      },
      {
        type: "paragraph",
        text: "Place the component in the article page, not in the root layout. Layout JSON would describe every URL as the same article. The page already knows the slug, the title, and the cover. Pass those in. If a post has no cover, omit image instead of pointing at the logo and calling it the article image.",
      },
      {
        type: "heading",
        level: 2,
        id: "check",
        text: "Check the rendered HTML",
      },
      {
        type: "steps",
        items: [
          {
            title: "View the page source",
            text: "Search for application/ld+json. You want one BlogPosting for the article you opened, not a copy left over from a shared layout.",
          },
          {
            title: "Compare three strings",
            text: "The headline, the h1, and the title tag should describe the same piece. They do not have to be character-identical if the title tag adds the site name.",
          },
          {
            title: "Open the image URL",
            text: "Paste the image value into a browser. A 404 image in JSON-LD is a broken fact, even if the page looks fine because of a different img tag.",
          },
          {
            title: "Validate, then wait",
            text: "Use Google's Rich Results Test on the canonical URL after deploy. Structured data is a hint. It does not guarantee a rich result.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "avoid",
        text: "What not to mark up",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Content that is not visible on the page. The JSON should describe the article the person can read.",
          "A FAQ block you added only for schema and hid with CSS.",
          "Dates in the future used as a freshness trick. Use the real publish date.",
          "A different canonical in the JSON than in the link rel=canonical tag.",
        ],
      },
      {
        type: "paragraph",
        text: "On a developer blog the highest-leverage markup is the article itself plus breadcrumbs. Organization and WebSite can live on the homepage. Article pages stay specific. When you add a field, add it because a human can see the matching fact, not because a checklist said the property exists.",
      },
      {
        type: "heading",
        level: 2,
        id: "breadcrumbs",
        text: "Breadcrumbs should match the links",
      },
      {
        type: "paragraph",
        text: "A BreadcrumbList is worth adding when the page already shows the trail. Use the same three hops a person can click: Home, Guides, and the article. Each item needs a position, a name, and an absolute item URL. Do not include a crumb that is not a link, and do not include the query string you use for previews. If the visible trail says Guides and the JSON says Blog, you have two sites. Build the list from the same array that renders the nav, then append the current title. That way a rename of the section updates both. After deploy, view source and count the script tags. One article and one breadcrumb list is the goal. A second BlogPosting left in a shared layout will make every URL look like the homepage article, which is worse than shipping no JSON-LD at all.",
      },
      {
        type: "note",
        title: "Already on this site",
        text: "Guide pages already emit BlogPosting and BreadcrumbList from the post record. Use this pattern when you add a new content type, and keep the JSON on the server.",
      },
    ],
  },
  {
    slug: "supabase-storage-signed-urls",
    title: "Serve Private Files with Supabase Storage Signed URLs",
    description:
      "Keep a Storage bucket private, check the user on the server, and hand the browser a short-lived signed URL.",
    excerpt:
      "How to put customer files in a private Supabase bucket and share them with signed URLs that expire.",
    category: "Supabase",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/supabase-signed-urls.jpg",
    tags: ["Supabase", "Storage", "Security", "Next.js"],
    content: [
      {
        type: "paragraph",
        text: "Some files are public on purpose: a blog cover, a company logo, an open-source screenshot. Everything else should sit in a private bucket. Invoices, ID scans, project exports, and draft video stills are private even if the product page that links to them is not. A private bucket rejects anonymous reads. A signed URL is a temporary exception you create after you have decided this user is allowed to see this object.",
      },
      {
        type: "paragraph",
        text: "The mistake is to make the bucket public because the img tag was easier, or to sign every path the browser asks for. Signing is not authorization. Authorization is the check you run before you call createSignedUrl. The signature only proves that your server asked Storage for that path at that moment.",
      },
      {
        type: "heading",
        level: 2,
        id: "bucket",
        text: "Create the bucket as private",
      },
      {
        type: "paragraph",
        text: "In the Supabase dashboard, or in SQL, create the bucket with public set to false. Decide a path layout that includes the owner, such as userId/invoiceId.pdf. You will use that prefix in policies and in the server check. Do not store the object name as a guessable sequence if the file is sensitive. A random id is enough.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Public buckets are for assets you could email to a stranger.",
          "Private buckets are for anything tied to an account.",
          "The service-role key can read private objects. It does not belong in the browser.",
          "A signed URL is a bearer token for one object until it expires. Treat the URL like a secret.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "policy",
        text: "Let the owner upload, not the world",
      },
      {
        type: "paragraph",
        text: "Storage policies are row policies on storage.objects. A tight upload policy says the user can insert into this bucket only when the first folder matches their user id. That stops a signed-in user from overwriting someone else's file by choosing a path. Downloads can be denied entirely for the anon and authenticated roles if you want every read to go through a signed URL created on the server.",
      },
      {
        type: "code",
        language: "sql",
        filename: "supabase/storage-policy.sql",
        code: "create policy \"users upload own folder\"\non storage.objects\nfor insert\nto authenticated\nwith check (\n  bucket_id = 'private-docs'\n  and (storage.foldername(name))[1] = auth.uid()::text\n);\n",
      },
      {
        type: "heading",
        level: 2,
        id: "sign",
        text: "Sign on the server after a check",
      },
      {
        type: "paragraph",
        text: "A route handler loads the session, loads the row that points at the object, and compares the row's owner to the user. Only then does it ask Storage for a URL that lives for a minute or two. Sixty seconds is enough for an img tag or a redirect. An hour is reasonable for a download the user might retry. A year is a public file with extra steps.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/docs/[id]/route.ts",
        code: "import { createClient } from \"@supabase/supabase-js\";\n\nexport async function GET() {\n  const user = await requireUser();\n  const path = await pathForUser(user.id);\n\n  const supabase = createClient(\n    process.env.NEXT_PUBLIC_SUPABASE_URL!,\n    process.env.SUPABASE_SERVICE_ROLE_KEY!,\n  );\n\n  const signed = await supabase.storage\n    .from(\"private-docs\")\n    .createSignedUrl(path, 60);\n\n  if (signed.error || !signed.data) {\n    return new Response(\"Not available\", { status: 404 });\n  }\n\n  return Response.redirect(signed.data.signedUrl, 302);\n}\n\ndeclare function requireUser(): Promise<{ id: string }>;\ndeclare function pathForUser(userId: string): Promise<string>;\n",
      },
      {
        type: "paragraph",
        text: "The non-null assertions in that sample are a sketch, not a style to copy into production. Read the environment at startup and fail the deploy if the service-role key is missing. Never prefix that key with NEXT_PUBLIC. The browser only receives the signed URL, and only after requireUser and pathForUser agree.",
      },
      {
        type: "heading",
        level: 2,
        id: "expire",
        text: "Expiry, caching, and logs",
      },
      {
        type: "paragraph",
        text: "Do not cache the redirect at the CDN. A cached 302 would hand the same signed URL to the next visitor. Send the file response as private, or generate the URL on each request. If you embed the URL in HTML that is itself cached, you have published the file for as long as that HTML lives. Generate the URL when the user opens the document, not when you render a shared page.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Prefer a short TTL and a fresh signature over a long URL stored in the database.",
          "Delete the object when you delete the account, or the signature check is protecting a file you meant to erase.",
          "Log the object path and the user id. Do not log the full signed URL.",
          "If a link leaks, wait for expiry or rotate by moving the object to a new path.",
        ],
      },
      {
        type: "paragraph",
        text: "Public blog images do not need any of this. Put those in a public bucket or in your own /public folder and cache them. Signed URLs are for files whose absence should look like a 404 to everyone except the owner. When you are unsure which bucket a new upload belongs in, choose private and promote it later.",
      },
      {
        type: "heading",
        level: 2,
        id: "uploads",
        text: "Uploads need a size and a type",
      },
      {
        type: "paragraph",
        text: "A signed download is only half the feature. The upload that created the object should reject a file you will not want to store: the wrong MIME type, a size above the limit you can afford, and a path that escapes the user's folder. Check those on the server even if the browser input has an accept attribute. Store the path on a row the user owns, and sign from that row, not from a path query parameter. A handler that signs whatever string arrives in the URL is a private bucket with a public index. When you delete a document, delete the row and the object in the same action. An orphaned object remains readable to anyone who saved the old signed URL until that URL expires, and it remains in the bucket after that, waiting for the next signature.",
      },
      {
        type: "note",
        title: "Keys",
        text: "The service-role key in the sample is a name, not a value. This blog does not ship a Supabase client. Use your own project URL and keep the service-role key on the server.",
      },
    ],
  },
];
