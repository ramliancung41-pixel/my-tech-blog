import type { Post } from "../posts";

export const viralGuides: Post[] = [
  {
    slug: "how-i-fixed-vercel-function-invocation-timeout-nextjs",
    title:
      "How I Fixed Vercel FUNCTION_INVOCATION_TIMEOUT on My Next.js AI Video App (Without Breaking Multi-Tool Pipelines)",
    description:
      "A step-by-step engineering case study on diagnosing Vercel Serverless Function Timeout limits (Hobby 10s execution limit), refactoring synchronous API pipelines into an asynchronous polling job, and preventing multi-tool breaks on Next.js.",
    excerpt:
      "A step-by-step engineering case study on diagnosing Vercel Serverless Function Timeout limits (Hobby 10s execution limit), refactoring synchronous API pipelines into an asynchronous polling job, and preventing multi-tool breaks on Next.js.",
    category: "Development",
    date: "2026-12-08",
    readingMinutes: 12,
    featured: true,
    author: "Far Hlem",
    coverImage: "/images/vercel-timeout-fix-diagram.png",
    coverAlt:
      "Before and after architecture diagram showing a blocking AI video request versus start-and-poll jobs",
    tags: ["Next.js", "Vercel", "API Refactoring", "Serverless", "AI Video", "Troubleshooting"],
    content: [
      {
        type: "paragraph",
        text: "I built a multi-tool AI video platform with two pipelines that looked simple in the UI: News Podcast and Video Recap. Each one wrote a script, generated speech with ElevenLabs, then asked fal.ai for video or lip-sync. In local development the request felt slow but finished. After deploy, the same button returned a red Vercel error: FUNCTION_INVOCATION_TIMEOUT.",
      },
      {
        type: "paragraph",
        text: "That was the moment I treated serverless limits as a product constraint, not a fluke. On the Hobby plan the default function duration is strict — about 10 seconds unless you raise maxDuration, and even then you only get into the 10–60 second range depending on the runtime and plan. A media pipeline that waits on three external APIs will blow through that window almost every time.",
      },
      {
        type: "paragraph",
        text: "This is the troubleshooting path I actually used: diagnose why a synchronous route dies, bump duration as a temporary ceiling, then refactor into start-and-poll jobs so Podcast and Recap stay isolated. The goal was a fix that did not break the other tool when I changed one pipeline.",
      },
      {
        type: "heading",
        level: 2,
        id: "diagnose",
        text: "Step 1: Diagnose the bottleneck (why synchronous fails)",
      },
      {
        type: "paragraph",
        text: "The first version of the API was one handler. The browser POSTed the prompt, and the route awaited every stage before it answered:",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Generate or clean the script.",
          "Call ElevenLabs and wait for the audio buffer or URL.",
          "Submit fal.ai video or lip-sync and wait until the model finished.",
          "Compose the result and return JSON to the client.",
        ],
      },
      {
        type: "paragraph",
        text: "That design is doomed on a serverless API route. Each network hop is unpredictable. ElevenLabs can take several seconds. fal.ai video jobs often take tens of seconds, sometimes longer under load. Lip-sync adds another wait. The Vercel function holds a slot the entire time. When the clock hits the limit, the platform kills the invocation. The client sees FUNCTION_INVOCATION_TIMEOUT even if the upstream job later succeeds in the vendor dashboard.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/generate/route.ts",
        code: "// Before: one request owns the whole pipeline\nexport async function POST(req: Request) {\n  const body = await req.json();\n  const script = await writeScript(body.prompt);\n  const audio = await elevenLabsSpeak(script); // seconds\n  const video = await falVideoOrLipSync(audio); // often 20–90s\n  return Response.json({ url: video.url });\n}\n",
      },
      {
        type: "paragraph",
        text: "Logs made the pattern obvious. Short health checks returned in milliseconds. The generate route died near the plan limit with no application exception. The bottleneck was orchestration time, not a TypeScript bug.",
      },
      {
        type: "note",
        title: "What the error is telling you",
        text: "FUNCTION_INVOCATION_TIMEOUT means the function ran longer than Vercel allows. Retrying the same synchronous handler does not fix it. The work has to leave the request.",
      },
      {
        type: "heading",
        level: 2,
        id: "max-duration",
        text: "Step 2: Increase max duration in config",
      },
      {
        type: "paragraph",
        text: "Raising maxDuration is a valid first aid on Hobby, where you can lift the ceiling toward 60 seconds. I added it so slightly slower jobs could finish while I refactored. It is not the long-term design. A fal.ai render can still exceed 60 seconds, and holding the function open wastes quota.",
      },
      {
        type: "paragraph",
        text: "On App Router projects, duration can live in vercel.json, or as export const maxDuration on the route. I used the project config while testing the Hobby maximum:",
      },
      {
        type: "code",
        language: "json",
        filename: "vercel.json",
        code: "{\n  \"functions\": {\n    \"app/api/**/*.ts\": {\n      \"maxDuration\": 60\n    }\n  }\n}\n",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/generate/route.ts",
        code: "// Optional route-level ceiling while you migrate\nexport const maxDuration = 60;\n",
      },
      {
        type: "paragraph",
        text: "After redeploy, a few short clips survived. Longer recaps still timed out. That confirmed the limit was real and that duration config only buys a little headroom.",
      },
      {
        type: "heading",
        level: 2,
        id: "async-poll",
        text: "Step 3: Refactor into async polling (the modern fix)",
      },
      {
        type: "paragraph",
        text: "The durable fix is to stop waiting inside the first request. Split the work into two endpoints.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "**/api/.../start** accepts the job, stores initial state, kicks off the background pipeline (for example a fal.ai queue submit), and returns 200 with a jobId in about two seconds.",
          "**/api/.../status?jobId=...** reads the job record and returns the current stage, error, or final URL. That read is cheap and finishes well under the timeout.",
        ],
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/recap/start/route.ts",
        code: "export async function POST(req: Request) {\n  const body = await req.json();\n  const jobId = crypto.randomUUID();\n  await saveJob(\"recap\", jobId, { status: \"queued\", stage: \"script\" });\n  // Fire-and-forget or queue submit; do not await the full render here\n  void runRecapPipeline(jobId, body);\n  return Response.json({ jobId }, { status: 200 });\n}\n",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/recap/status/route.ts",
        code: "export async function GET(req: Request) {\n  const jobId = new URL(req.url).searchParams.get(\"jobId\");\n  if (!jobId) return Response.json({ error: \"Missing jobId\" }, { status: 400 });\n  const job = await readJob(\"recap\", jobId);\n  if (!job) return Response.json({ error: \"Not found\" }, { status: 404 });\n  return Response.json(job);\n}\n",
      },
      {
        type: "paragraph",
        text: "If the pipeline itself is long, the worker should also be stepwise: write script, start ElevenLabs, submit fal.ai, then let status checks or webhooks advance the record. Each serverless tick stays short. The user still sees progress because the UI polls.",
      },
      {
        type: "figure",
        src: "/images/vercel-timeout-fix-diagram.png",
        alt: "Vercel Timeout Fix - Asynchronous Architecture",
        caption:
          "The \"Before vs. After\" shift from synchronous timeout-prone endpoint blocking to an asynchronous start-and-poll architecture.",
      },
      {
        type: "heading",
        level: 2,
        id: "isolate-tools",
        text: "Step 4: Keep multiple tools separated (no cross-over breaks)",
      },
      {
        type: "paragraph",
        text: "The timeout was only half the production risk. News Podcast and Video Recap shared a generate helper and a single client hook. When I changed recap polling, podcast jobs started reading the wrong status key. Multi-tool apps break when one feature mutates shared mutable state.",
      },
      {
        type: "paragraph",
        text: "I split the surfaces completely:",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Podcast routes live under **/api/podcast/start** and **/api/podcast/status**.",
          "Recap routes live under **/api/recap/start** and **/api/recap/status**.",
          "Each tool stores jobs under its own prefix, for example `podcast:job:{id}` and `recap:job:{id}`.",
          "Each page uses its own polling hook, so a recap interval cannot cancel a podcast job.",
        ],
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/jobs.ts",
        code: "type Tool = \"podcast\" | \"recap\";\n\nexport function jobKey(tool: Tool, jobId: string) {\n  return `${tool}:job:${jobId}`;\n}\n\nexport async function saveJob(tool: Tool, jobId: string, value: unknown) {\n  await store.set(jobKey(tool, jobId), value);\n}\n\nexport async function readJob(tool: Tool, jobId: string) {\n  return store.get(jobKey(tool, jobId));\n}\n",
      },
      {
        type: "paragraph",
        text: "Shared utilities can still format errors or talk to storage. Shared job identity cannot. After the split, I could change recap lip-sync without touching the podcast voice settings.",
      },
      {
        type: "heading",
        level: 2,
        id: "frontend-poll",
        text: "Step 5: Add a frontend polling loop",
      },
      {
        type: "paragraph",
        text: "The React client starts the job, stores jobId, then asks for status every 3 seconds. setInterval works if you clear it on unmount. Recursive setTimeout is safer when a status request is slower than the interval, because the next tick waits until the previous one finishes.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "hooks/useRecapJob.ts",
        code: "\"use client\";\n\nimport { useEffect, useState } from \"react\";\n\ntype JobState = { status: string; stage?: string; url?: string; error?: string };\n\nexport function useRecapJob(jobId: string | null) {\n  const [job, setJob] = useState<JobState | null>(null);\n\n  useEffect(() => {\n    if (!jobId) return;\n    let cancelled = false;\n    let timer: ReturnType<typeof setTimeout>;\n\n    async function tick() {\n      const res = await fetch(`/api/recap/status?jobId=${jobId}`);\n      const data = (await res.json()) as JobState;\n      if (cancelled) return;\n      setJob(data);\n      if (data.status !== \"done\" && data.status !== \"failed\") {\n        timer = setTimeout(tick, 3000);\n      }\n    }\n\n    tick();\n    return () => {\n      cancelled = true;\n      clearTimeout(timer);\n    };\n  }, [jobId]);\n\n  return job;\n}\n",
      },
      {
        type: "paragraph",
        text: "The UI maps stage to copy: writing script, generating voice, rendering video, done. The button stays disabled while status is queued or running. Failures show the stored error instead of a generic timeout page. Because polling is a short GET, the browser never waits on the render itself.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Poll every 3 seconds, not every 300ms, to stay kind to free-tier limits.",
          "Stop polling on done, failed, or component unmount.",
          "Keep podcast and recap hooks separate even if the loop looks identical.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "conclusion",
        text: "Conclusion",
      },
      {
        type: "paragraph",
        text: "FUNCTION_INVOCATION_TIMEOUT on this app was a design smell: a web request was pretending to be a media worker. Raising maxDuration to 60 seconds made the Hobby limit visible and bought time. The real repair was asynchronous start-and-poll, isolated Podcast and Recap state, and a frontend loop that reports progress without blocking.",
      },
      {
        type: "paragraph",
        text: "Offloading heavier tasks to queues saves execution time because each function does a small unit of work. It also improves UX: the page stays interactive, users see which stage is running, and one slow fal.ai job no longer kills the HTTP response. If you orchestrate Script → ElevenLabs → fal.ai video or lip-sync, start the job, return a jobId, and let status polling finish the story.",
      },
    ],
  },
  {
    slug: "why-ai-agents-are-replacing-chatbots-2026",
    title:
      "Why AI Agents Are Replacing Traditional Chatbots in 2026 (And How to Build Your First Workflow)",
    description:
      "Discover why autonomous AI agents are overtaking traditional chatbots in 2026, top creator and developer workflows, and how to build reliable agent pipelines without hitting serverless timeouts.",
    excerpt:
      "Discover why autonomous AI agents are overtaking traditional chatbots in 2026, top creator and developer workflows, and how to build reliable agent pipelines without hitting serverless timeouts.",
    category: "AI Coding",
    date: "2026-12-07",
    readingMinutes: 11,
    featured: true,
    author: "CodeAndBuild",
    coverImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=1600&auto=format&fit=crop",
    coverAlt:
      "Abstract network of glowing nodes suggesting autonomous AI agent workflows",
    tags: ["AI Agents", "Chatbots", "Workflows", "Automation", "2026"],
    content: [
      {
        type: "paragraph",
        text: "In 2026, the product people still call a \"chatbot\" is often something else under the hood. Traditional chatbots answer one message and wait. AI agents plan a job, call tools, check the result, and keep going until the job is done or a guardrail stops them. That shift is why creators and solo developers are moving budgets from FAQ bots to agent workflows that ship drafts, PRs, localized clips, and research briefs while you sleep.",
      },
      {
        type: "paragraph",
        text: "This guide explains the difference in plain language, shows three workflows that are trending right now, and walks through a reliable build pattern that survives free-tier limits and serverless timeouts.",
      },
      {
        type: "heading",
        level: 2,
        id: "chatbots-vs-agents",
        text: "1. Chatbots talk; AI agents execute",
      },
      {
        type: "paragraph",
        text: "A traditional chatbot is a single-turn (or short multi-turn) conversation. You ask, it replies, maybe it looks up a FAQ, and the loop ends when the chat ends. Useful for support macros. Weak when the work needs files, APIs, retries, or judgment across steps.",
      },
      {
        type: "paragraph",
        text: "An AI agent runs a Plan → Act → Observe → Refine loop. It breaks a goal into steps, calls tools (search, code edit, subtitle API, email API), reads what came back, and revises the plan. The conversation is optional. The outcome is the point: a merged PR, a folder of localized videos, or a morning briefing in your inbox.",
      },
      {
        type: "table",
        headers: ["Trait", "Traditional chatbot", "AI agent"],
        rows: [
          ["Unit of work", "One reply", "A completed goal"],
          ["Tools", "Rare or scripted", "Search, code, APIs, files"],
          ["Memory of the job", "Chat history", "Plan + tool results + state"],
          ["Failure mode", "Wrong answer", "Retry, branch, or stop with a report"],
          ["Best fit", "FAQ and routing", "Pipelines and multi-step ops"],
        ],
      },
      {
        type: "note",
        title: "The one-line test",
        text: "If the user still has to copy the answer into five other tools, you built a chatbot. If the system finishes those five steps (or asks one clarifying question and then finishes), you are in agent territory.",
      },
      {
        type: "heading",
        level: 2,
        id: "trending-workflows",
        text: "2. Three high-impact AI agent workflows trending right now",
      },
      {
        type: "heading",
        level: 3,
        id: "content-localization",
        text: "Automated content and video localization pipelines",
      },
      {
        type: "paragraph",
        text: "Creators generate a master video once, then an agent transcribes, translates, burns or soft-subs, and exports language variants. The agent observes failed subtitle timings, re-runs only the broken segment, and writes a publish checklist. That is Plan → Act → Observe → Refine on media, not chat.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Plan:** detect source language, target locales, and caption style.",
          "**Act:** call ASR, translation, and burn-in or sidecar export tools.",
          "**Observe:** validate timing, reading speed, and missing lines.",
          "**Refine:** re-queue only failed locales; log successes for the next upload.",
        ],
      },
      {
        type: "heading",
        level: 3,
        id: "coding-deploy",
        text: "Autonomous coding and deployment assistants",
      },
      {
        type: "paragraph",
        text: "Coding agents no longer stop at a code snippet. They open the repo, propose a patch, run tests, fix the failing assertion, and open a PR. On a constrained free tier, the winning pattern is small scoped jobs: \"add the contact form validation,\" not \"rebuild the product.\" Deployment assistants then wait on the preview URL, check HTTP 200, and comment the result.",
      },
      {
        type: "code",
        language: "text",
        filename: "agent-coding-brief.txt",
        code: "Goal: Add Zod validation to the contact Server Action.\nConstraints: no new dependencies beyond zod; keep existing UI.\nDone when: npm run build passes and invalid emails return a field error.\nDo not: push to production or change unrelated files.\n",
      },
      {
        type: "heading",
        level: 3,
        id: "inbox-research",
        text: "Inbox triage and research briefings",
      },
      {
        type: "paragraph",
        text: "Solo operators drown in newsletters and competitor links. An agent labels mail, drafts short replies for approval, and turns saved URLs into a one-page briefing: claims, sources, and open questions. Chatbots summarize one paste. Agents maintain a recurring pipeline with a schedule and a written output format.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Define the output contract",
            text: "Example: five bullets, three links, one \"what to ignore\" section. Agents need a done shape.",
          },
          {
            title: "Whitelist tools",
            text: "Allow fetch + summarize. Deny send-email until a human clicks approve.",
          },
          {
            title: "Store run state",
            text: "Save job id, last URL processed, and errors so a retry does not duplicate work.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "reliable-agents",
        text: "3. How to build a reliable AI agent without breaking free-tier limits",
      },
      {
        type: "paragraph",
        text: "Free serverless functions time out. Free model tiers rate-limit. Agents that try to do everything in one HTTP request fail in production even when the demo looked fine. Use three patterns.",
      },
      {
        type: "heading",
        level: 3,
        id: "start-and-poll",
        text: "Use a start-and-poll pattern",
      },
      {
        type: "paragraph",
        text: "Kick off the job, persist a job id, and return immediately. A second route or queue worker polls status, advances one step, and saves progress. The browser or cron hits \"status\" until the job is complete. That keeps each invocation under timeout limits and makes retries cheap.",
      },
      {
        type: "code",
        language: "ts",
        filename: "agent-job.ts",
        code: "type AgentJob = {\n  id: string;\n  status: \"queued\" | \"running\" | \"done\" | \"failed\";\n  step: \"plan\" | \"act\" | \"observe\" | \"refine\";\n  payload: Record<string, unknown>;\n  error?: string;\n};\n\n// POST /api/agent/start  -> create job, enqueue first step, return { id }\n// POST /api/agent/tick   -> load job, run ONE step, save, return status\n// GET  /api/agent/:id    -> read-only status for the UI or cron\n",
      },
      {
        type: "heading",
        level: 3,
        id: "isolate-pipelines",
        text: "Isolate independent pipelines",
      },
      {
        type: "paragraph",
        text: "Do not chain localization, coding, and inbox triage in one mega-agent. Separate queues mean a stuck subtitle job cannot block a deploy check. Shared code can live in a tools library; shared failure should not.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**One goal per agent.** Narrow prompts reduce runaway tool calls.",
          "**Idempotent steps.** Re-running \"export Spanish captions\" must not create duplicates.",
          "**Budget caps.** Max tool calls, max tokens, and max wall time per job.",
        ],
      },
      {
        type: "heading",
        level: 3,
        id: "guardrails",
        text: "Guardrails and rate limits",
      },
      {
        type: "paragraph",
        text: "Treat the model as untrusted code that proposes actions. Allow-list tools. Require human approval for irreversible actions (send email, push to main, charge a card). Back off on 429s with jitter. Log every tool call so you can audit cost and mistakes.",
      },
      {
        type: "code",
        language: "ts",
        filename: "guardrails.ts",
        code: "const ALLOWED_TOOLS = new Set([\"search\", \"readFile\", \"writeDraft\", \"runTests\"]);\n\nexport function assertToolAllowed(name: string) {\n  if (!ALLOWED_TOOLS.has(name)) {\n    throw new Error(`Tool blocked by policy: ${name}`);\n  }\n}\n\nexport function withinBudget(calls: number, max = 12) {\n  if (calls >= max) throw new Error(\"Agent hit tool-call budget\");\n}\n",
      },
      {
        type: "note",
        title: "Free-tier survival rule",
        text: "Prefer many short ticks over one long request. Prefer drafts + approval over silent production writes. Prefer caching tool results for the job id so a retry does not burn the quota twice.",
      },
      {
        type: "heading",
        level: 2,
        id: "what-it-means",
        text: "4. What this means for solo creators and developers",
      },
      {
        type: "paragraph",
        text: "You do not need a platform team to benefit. Pick one painful weekly chore — captions in three languages, a changelog draft from merged PRs, or a Monday research brief — and wrap it in a start-and-poll agent with a written done condition. Keep the chatbot for \"what is your refund policy.\" Move everything that looks like a checklist into an agent.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Write the outcome first (file, PR, briefing), not the chat persona.",
          "Ship one workflow end-to-end before you add a second.",
          "Measure failures: timeouts, rate limits, and human edit time after the draft.",
          "Only then scale concurrency or paid model tiers.",
        ],
      },
      {
        type: "paragraph",
        text: "In 2026, the winners are not the people with the cleverest greeting message. They are the people whose agents quietly finish work. Build the smallest reliable loop you can trust, put guardrails around the dangerous tools, and let chat stay optional.",
      },
    ],
  },
  {
    slug: "7-free-ai-tools-build-apps-games-websites-2027",
    title: "7 Free AI Tools That Can Help You Build Apps, Games & Websites in 2027",
    description:
      "A practical starter stack for beginners: Cursor, Blender, Unity, ElevenLabs, Firebase, GitHub, and CapCut — free tools to build apps, games, websites, and AI video in 2027.",
    excerpt:
      "Seven free tools beginners can use today to build websites, apps, games, voices, and social videos with AI.",
    category: "AI Coding",
    date: "2026-12-02",
    readingMinutes: 10,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/ai-tools-2026.jpg",
    coverAlt:
      "Modern creator workstation with laptop and tools for building apps, games, and AI content",
    tags: ["AI Tools", "Beginners", "Cursor", "Unity", "Firebase", "Free"],
    content: [
      {
        type: "paragraph",
        text: "If you want to learn how to create something with AI in 2027, you do not need a paid course stack on day one. You need a small set of free tools, one project idea, and a habit of finishing small builds. This guide is that starter kit: seven tools that cover coding, 3D, games, voice, backend, version control, and video editing.",
      },
      {
        type: "paragraph",
        text: "Use them together as a pipeline. Design a character in Blender, drop it into Unity, generate a voice in ElevenLabs, cut the trailer in CapCut, store the game code on GitHub, and ship a companion site with Cursor and Firebase. Each section below tells you what the tool is for, what to do first, and a copy-paste prompt or next step.",
      },
      {
        type: "heading",
        level: 2,
        id: "stack",
        text: "The 2027 beginner stack at a glance",
      },
      {
        type: "table",
        headers: ["Tool", "What you build", "Best first project"],
        rows: [
          ["Cursor AI", "Websites and apps", "A one-page portfolio or a simple Next.js tool"],
          ["Blender", "3D characters and animation", "A low-poly character you can export"],
          ["Unity", "Android and PC games", "A tiny 3D scene with one moving character"],
          ["ElevenLabs", "Realistic AI voiceovers", "A 30-second trailer voice"],
          ["Firebase", "Auth and databases", "Email login + one user profile"],
          ["GitHub", "Code backup and collaboration", "A public repo for your first project"],
          ["CapCut", "Social AI videos", "A 45-second Short of your build"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "cursor",
        text: "1. Cursor AI — build websites and apps with AI",
      },
      {
        type: "paragraph",
        text: "Cursor is an AI code editor. You describe what you want in plain English, and it edits files in a real project. That makes it the fastest way for beginners to start shipping websites and small apps without memorizing every framework detail first.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Install and open a folder",
            text: "Download Cursor, create a new empty project folder, and open it. Ask Cursor to scaffold a simple Next.js or static site.",
          },
          {
            title: "Give it one job at a time",
            text: "Do not ask for a whole SaaS. Ask for a homepage, then a contact form, then deployment notes.",
          },
          {
            title: "Read the diff before you accept",
            text: "Accept changes only after you understand what file changed. That is how you learn while the AI types.",
          },
        ],
      },
      {
        type: "code",
        language: "text",
        filename: "cursor-first-prompt.txt",
        code: "Create a simple Next.js App Router homepage for a beginner portfolio.\n- One hero with my name and what I build\n- Three project cards with title, one sentence, and a button\n- Dark theme, mobile-first, no heavy libraries\n- Keep the code in plain files I can read\nDo not invent APIs or paid services.\n",
      },
      {
        type: "paragraph",
        text: "When you are ready for deeper Cursor habits, use our [Cursor rules for Next.js](/blog/cursor-rules-for-nextjs) and the [prompt pack that saves hours](/blog/cursor-prompts-that-save-hours).",
      },
      {
        type: "heading",
        level: 2,
        id: "blender",
        text: "2. Blender — create 3D characters and animations",
      },
      {
        type: "paragraph",
        text: "Blender is free 3D software. In 2027 it is still the best zero-cost way to model characters, props, and short animations before you move them into a game engine or an AI video pipeline.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Start low-poly.** A simple blocky character teaches topology faster than a hyper-real face.",
          "**Name your objects.** Head, body, arm_L, arm_R. Clean names survive export into Unity.",
          "**Export as FBX.** Keep scale consistent. One meter in Blender should mean one meter in Unity.",
          "**Save a turnaround.** Front, side, and back views help you stay consistent across tools.",
        ],
      },
      {
        type: "note",
        title: "Next guide on this site",
        text: "When your mesh is ready, follow [Blender to Unity export scale](/blog/blender-to-unity-export-scale) and [low-poly character Blender to Unity](/blog/low-poly-character-blender-unity).",
      },
      {
        type: "heading",
        level: 2,
        id: "unity",
        text: "3. Unity — make Android and PC games",
      },
      {
        type: "paragraph",
        text: "Unity turns 3D assets into playable games for PC and Android. Pair it with Blender for art and Cursor for scripts when you get stuck. Keep your first game tiny: one level, one character, one goal.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Create a 3D URP project",
            text: "Use the Universal Render Pipeline template so lighting stays simple and mobile-friendly.",
          },
          {
            title: "Import your Blender FBX",
            text: "Drop the character into Assets, set scale, and place it on a ground plane.",
          },
          {
            title: "Add one control script",
            text: "Move the character with WASD or a virtual joystick. Do not add combat, inventory, or multiplayer yet.",
          },
          {
            title: "Build once early",
            text: "Make a PC build on day one. Early builds catch missing scenes and broken input.",
          },
        ],
      },
      {
        type: "code",
        language: "text",
        filename: "unity-ai-help-prompt.txt",
        code: "Write a simple Unity C# script for a beginner.\n- Move a CharacterController with WASD\n- Camera stays behind the player\n- Comments explain each line\n- No packages beyond built-in Unity APIs\n",
      },
      {
        type: "heading",
        level: 2,
        id: "elevenlabs",
        text: "4. ElevenLabs — generate realistic AI voices",
      },
      {
        type: "paragraph",
        text: "ElevenLabs turns a script into natural speech. Use it for game trailers, YouTube voiceovers, and product demos. Pick one voice and keep it for the whole channel so listeners recognize you.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Write a short script first (80 to 120 words for a Short).",
          "Add punctuation for pacing: commas for short pauses, periods for longer ones.",
          "Export WAV or MP3 and edit in CapCut.",
          "Do not clone a real person's voice without permission.",
        ],
      },
      {
        type: "paragraph",
        text: "Developers who want voice in a Next.js app can follow [ElevenLabs voiceover in Next.js](/blog/elevenlabs-voiceover-nextjs).",
      },
      {
        type: "heading",
        level: 2,
        id: "firebase",
        text: "5. Firebase — build app databases and authentication",
      },
      {
        type: "paragraph",
        text: "Firebase gives beginners auth, a database, and hosting pieces without running your own server on day one. It pairs well with a Cursor-built web app when you need login and saved user data.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Create a Firebase project",
            text: "Enable Email/Password auth first. Add Google sign-in later if you need it.",
          },
          {
            title: "Add a users collection",
            text: "Store only what you need: display name, createdAt, and a free-plan flag.",
          },
          {
            title: "Lock it down with rules",
            text: "Users should read and write only their own documents. Never leave open rules in production.",
          },
          {
            title: "Keep secrets on the server",
            text: "Admin keys stay in server routes or Cloud Functions, never in client bundles.",
          },
        ],
      },
      {
        type: "code",
        language: "text",
        filename: "firebase-rules-goal.txt",
        code: "Goal for beginner Firestore rules:\n- Signed-in users can read/write only /users/{uid} where uid == request.auth.uid\n- Deny everything else by default\nAsk Cursor to generate the rules file and explain each line.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "github",
        text: "6. GitHub — store and manage coding projects",
      },
      {
        type: "paragraph",
        text: "GitHub is where your projects live safely. If your laptop dies, the repo still exists. If you want a job or collaborators later, your history is already public and readable.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Create a GitHub account and a new empty repository.",
          "Commit early: `git add .` then a short message like \"Add homepage\".",
          "Push after every working session.",
          "Add a README that says what the project does and how to run it.",
          "Never commit `.env` files or API keys.",
        ],
      },
      {
        type: "note",
        title: "Deploy tip",
        text: "Connect the GitHub repo to Vercel for free Next.js hosting. Every push can rebuild the site automatically.",
      },
      {
        type: "heading",
        level: 2,
        id: "capcut",
        text: "7. CapCut — edit AI videos for social media",
      },
      {
        type: "paragraph",
        text: "CapCut is the free editor most beginners use to publish Shorts, Reels, and TikToks. Bring in your Unity gameplay clip, ElevenLabs voice, and a few AI stills. Keep each video under 60 seconds and change the picture every few seconds.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Drop the voice first",
            text: "Lay the ElevenLabs audio on the timeline. Cut visuals to the words.",
          },
          {
            title: "Add captions",
            text: "Auto captions help muted viewers. Fix names and product terms by hand.",
          },
          {
            title: "Export vertical",
            text: "1080×1920 for Shorts and Reels. Keep the subject in the center third.",
          },
          {
            title: "Post with a clear hook",
            text: "First line of the caption should match the first two seconds of the video.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "For a full faceless Shorts workflow, see [faceless YouTube Shorts with AI](/blog/faceless-youtube-shorts-with-ai).",
      },
      {
        type: "heading",
        level: 2,
        id: "week-plan",
        text: "A simple week-one plan",
      },
      {
        type: "table",
        headers: ["Day", "Tool focus", "Finish this"],
        rows: [
          ["Day 1", "Cursor + GitHub", "Portfolio homepage in a public repo"],
          ["Day 2", "Blender", "One low-poly character exported as FBX"],
          ["Day 3", "Unity", "Character walking on a ground plane"],
          ["Day 4", "ElevenLabs + CapCut", "30-second trailer of the walk cycle"],
          ["Day 5", "Firebase", "Login screen that saves a display name"],
          ["Day 6–7", "Polish + publish", "README, deploy site, post the Short"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "learn-path",
        text: "Where to go next on CodeAndBuild",
      },
      {
        type: "paragraph",
        text: "CodeAndBuild is built for beginners who want to create with AI. Publish and practice across these four tutorial lanes:",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**[AI Coding](/topics/ai-coding)** — build apps and websites with AI editors and APIs.",
          "**[AI Video & Art](/topics/ai-video-art)** — prompts, stills, voice, and short films.",
          "**[Game Development](/topics/game-development)** — Blender, Unity, and 3D characters.",
          "**[Web Development](/topics/web-development)** — Next.js, HTML/CSS/JS patterns, and backends.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "monetize",
        text: "How this content can earn later",
      },
      {
        type: "paragraph",
        text: "Traffic comes first. Publish practical tutorials with steps, prompts, and screenshots. Once readers return every week, monetize carefully:",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Google AdSense** on long, useful guides (this site’s model).",
          "**Affiliate links** for tools you genuinely use, labeled clearly.",
          "**Sponsored articles** that still teach a real workflow.",
          "**Premium tutorials or downloadable project files** for readers who want the finished kit.",
        ],
      },
      {
        type: "note",
        title: "Cadence that works",
        text: "Aim for three quality tutorials every week. Each one should help a beginner finish one concrete thing the same day — not a vague overview of \"the future of AI\".",
      },
      {
        type: "heading",
        level: 2,
        id: "start",
        text: "Start today",
      },
      {
        type: "paragraph",
        text: "Pick one tool from this list and finish a 60-minute project before you open the next app. Cursor for a page. Blender for a character. CapCut for a Short. The stack only works when each piece ships something small. That is how CodeAndBuild wants beginners to learn in 2027: create first, then level up.",
      },
    ],
  },
  {
    slug: "chatgpt-that-sounds-like-a-real-human",
    title: "How to Make ChatGPT Sound Like a Real Human (Without the Robot Tone)",
    description:
      "Practical prompt habits that stop ChatGPT from sounding like a brochure: voice rules, rewrite loops, and copy-paste templates for emails, posts, and scripts.",
    excerpt:
      "The small prompt habits that make ChatGPT write like a person you know, not a press release.",
    category: "AI Coding",
    date: "2026-11-27",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/chatgpt-effectively-2026.jpg",
    coverAlt:
      "Laptop on a wooden desk at dusk showing connected conversation nodes, with coffee, a notebook, and city lights outside",
    tags: ["ChatGPT", "Prompts", "Writing", "Creators"],
    content: [
      {
        type: "paragraph",
        text: "You can spot AI writing in about three lines. It loves tidy lists, soft adjectives, and sentences that never risk a real opinion. That voice is fine for a draft. It is terrible for anything a person is supposed to feel: a blog post, a cold email, a Shorts script, a product update. The good news is ChatGPT is not stuck sounding like that. You just have to stop asking it to \"write professionally\" and start giving it a person to imitate.",
      },
      {
        type: "paragraph",
        text: "This is the method I use when I want the output to pass as something I would actually send. No magic model. Just clearer instructions and one rewrite pass.",
      },
      {
        type: "heading",
        level: 2,
        id: "why-it-sounds-fake",
        text: "Why ChatGPT defaults to brochure mode",
      },
      {
        type: "paragraph",
        text: "Most people type a topic and hit enter. ChatGPT fills the gap with the safest average of everything it has seen: balanced takes, padded intros, and words like \"delve\", \"landscape\", and \"seamless\". It is not broken. It is doing what you asked when you asked for nothing specific.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Vague goals: \"write a blog about AI\" invites a generic essay.",
          "No audience: without a reader in mind, it writes for nobody.",
          "No voice: \"professional\" usually means stiff and empty.",
          "One-shot prompts: the first draft is almost never the human one.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "voice-card",
        text: "Give it a voice card before you ask for words",
      },
      {
        type: "paragraph",
        text: "Before the real request, paste a short voice card. Keep it under eight lines. This is the single change that does the most work.",
      },
      {
        type: "code",
        language: "text",
        filename: "voice-card.txt",
        code: "Write like a real person talking to a friend who builds stuff for a living.\n- Short sentences. Contractions are fine.\n- One clear opinion per section. No hedging with \"it depends\" unless I ask.\n- No buzzwords: delve, leverage, landscape, robust, seamless, unlock, game-changer.\n- No fake excitement. No \"Excited to share\".\n- Prefer concrete examples over abstract claims.\n- If you do not know something, say so instead of padding.\n",
      },
      {
        type: "note",
        title: "Save it once",
        text: "Drop the same voice card into a Custom GPT, a project instruction, or the top of a Cursor rule. You should not retype this every chat.",
      },
      {
        type: "heading",
        level: 2,
        id: "brief",
        text: "Write a tiny brief, not a topic",
      },
      {
        type: "paragraph",
        text: "A topic is \"ChatGPT tips\". A brief is who it is for, what they need to do next, and what success looks like. ChatGPT behaves better when the job is small and checkable.",
      },
      {
        type: "table",
        headers: ["Weak prompt", "Better brief"],
        rows: [
          [
            "Write an email about our update",
            "Write a 120-word email to existing users. Lead with what changed. One CTA to try the new export. Calm tone, no hype.",
          ],
          [
            "Make a LinkedIn post about AI",
            "LinkedIn post under 180 words. First line is a specific mistake I made last week. End with one question. No hashtag spam.",
          ],
          [
            "Script for a Short",
            "45-second voiceover, about 100 words. Hook in the first 8 words. One tip. No intro about how AI is changing the world.",
          ],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "rewrite",
        text: "The rewrite loop that kills the robot tone",
      },
      {
        type: "paragraph",
        text: "First drafts from ChatGPT are usually 70% useful and 30% plastic. Do not start over. Ask it to rewrite against a punch list.",
      },
      {
        type: "code",
        language: "text",
        filename: "rewrite-pass.txt",
        code: "Rewrite the draft above.\n1. Cut the first paragraph if it only restates the title.\n2. Replace every abstract claim with a concrete example.\n3. Break any sentence longer than 25 words.\n4. Remove words from this ban list: delve, leverage, landscape, robust, seamless, unlock, crucial, elevate.\n5. Keep my facts. Do not invent stats.\n6. Read it out loud in your head. If a line sounds like a brochure, rewrite that line only.\n",
      },
      {
        type: "paragraph",
        text: "Two passes are enough. After that you are polishing taste, which is your job, not the model's.",
      },
      {
        type: "heading",
        level: 2,
        id: "templates",
        text: "Three copy-paste templates that already sound human",
      },
      {
        type: "heading",
        level: 3,
        id: "email",
        text: "Cold-ish email",
      },
      {
        type: "code",
        language: "text",
        filename: "human-email.txt",
        code: "Using my voice card, write a short email.\nRecipient: [role] at [company].\nGoal: [one ask].\nContext I already know: [2 bullets].\nConstraints: under 110 words, no \"I hope this finds you well\", one question at the end.\n",
      },
      {
        type: "heading",
        level: 3,
        id: "blog",
        text: "Blog section",
      },
      {
        type: "code",
        language: "text",
        filename: "human-blog-section.txt",
        code: "Using my voice card, write one section for a blog post.\nSection job: [what the reader should learn].\nAudience: [who].\nMust include: [one example from real work].\nMust avoid: summary intros, numbered \"benefits\" lists unless I ask, ending with \"In conclusion\".\nLength: 180-220 words.\n",
      },
      {
        type: "heading",
        level: 3,
        id: "script",
        text: "Short video script",
      },
      {
        type: "code",
        language: "text",
        filename: "human-shorts-script.txt",
        code: "Using my voice card, write a 45-second script.\nTopic: [one tip].\nFormat: HOOK / WHY IT MATTERS / DO THIS / CLOSE.\nSpeakable out loud. No stage directions. No \"Hey guys\".\n",
      },
      {
        type: "heading",
        level: 2,
        id: "checks",
        text: "A 30-second human check before you publish",
      },
      {
        type: "steps",
        items: [
          {
            title: "Read it out loud",
            text: "If you stumble, the sentence is too long or too formal. Cut it.",
          },
          {
            title: "Hunt the opener",
            text: "Delete any first line that could sit on a thousand other articles unchanged.",
          },
          {
            title: "Count the opinions",
            text: "A human take has at least one line you would defend in a comment thread.",
          },
          {
            title: "Check for fake certainty",
            text: "If ChatGPT invented a stat or a quote, remove it. Guessing is how AI writing gets you in trouble.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "when-to-stop",
        text: "When to stop using ChatGPT for the words",
      },
      {
        type: "paragraph",
        text: "Use it to outline, rephrase, and stress-test. Keep the lines that carry your judgment for yourself: the story only you lived, the tradeoff you made, the thing that failed last Tuesday. Readers can tell when those parts are missing, even if every sentence is polished.",
      },
      {
        type: "note",
        title: "For coding prompts too",
        text: "The same idea applies in Cursor and other coding agents: give constraints, examples, and a ban on vague \"best practices\" filler. If you want developer-specific prompts, use the [Cursor prompt pack](/blog/cursor-prompts-that-save-hours).",
      },
    ],
  },
  {
    slug: "cinematic-ai-video-prompts",
    title: "24 Cinematic AI Video Prompts You Can Copy Today",
    description:
      "A free pack of 24 cinematic AI video prompts for 16:9 and 9:16, built from one formula you can reuse in any video model.",
    excerpt:
      "Copy-ready cinematic prompts for rain, desert, ocean, space, and city shots, plus the five-part formula that makes them work.",
    category: "AI Video",
    date: "2026-10-19",
    readingMinutes: 10,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/ai-video-prompt-pack.jpg",
    tags: ["AI Video", "Prompts", "Creators", "Free"],
    content: [
      {
        type: "paragraph",
        text: "Most AI video prompts fail for the same reason: they describe a picture and forget the camera. A video model needs to know what moves, how the camera moves, and how long the moment lasts. The 24 prompts below all follow one formula, so once you understand it you can write your own in a minute. Every prompt is plain text. Paste it into the video model you already use, set the duration to 5 to 8 seconds, and change the subject to fit your story.",
      },
      {
        type: "paragraph",
        text: "Save this page. The prompts are grouped by mood so you can build a full short from one section: an opening shot, a middle shot, and a closing shot that share the same light and color.",
      },
      {
        type: "heading",
        level: 2,
        id: "formula",
        text: "The five-part formula behind every prompt",
      },
      {
        type: "steps",
        items: [
          { title: "Shot size", text: "Wide, medium, close-up, or macro. One choice per prompt." },
          { title: "Subject and action", text: "One subject doing one visible thing: walking, turning, pouring, rising." },
          { title: "Place and time", text: "Where it happens and the light: blue hour, golden hour, neon night, overcast noon." },
          { title: "Camera move", text: "Slow push in, dolly left, orbit, crane up, handheld follow, or locked tripod." },
          { title: "Look", text: "Lens, color, and texture: anamorphic, 35mm film grain, shallow depth of field, soft haze." },
        ],
      },
      {
        type: "code",
        language: "text",
        filename: "formula.txt",
        code: "[shot size] of [subject] [doing one action], [place] at [time of day], [camera move], [lens and look], cinematic, no text\n",
      },
      {
        type: "note",
        title: "One action per clip",
        text: "If a prompt asks for a person to walk in, sit down, and pour coffee, the model has to squeeze three beats into six seconds. Pick one beat. Make the next beat the next clip.",
      },
      {
        type: "heading",
        level: 2,
        id: "city",
        text: "Night city and neon (6 prompts)",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Wide shot of a lone figure with a clear umbrella walking down a rain-soaked neon street at night, slow dolly following from behind, reflections on wet pavement, anamorphic, teal and magenta, cinematic, no text.",
          "Close-up of raindrops hitting a puddle that reflects pink and blue neon signs, locked tripod, macro lens, shallow depth of field, slow motion, cinematic, no text.",
          "Aerial wide shot of a futuristic city skyline at blue hour, slow crane forward between glowing towers, light haze, volumetric light, cinematic, no text.",
          "Medium shot of steam rising from a street food stall under warm bulbs at night, slow push in, 35mm film grain, warm orange against cool blue shadows, cinematic, no text.",
          "Wide shot of an empty subway platform as a train arrives with light streaks, locked tripod, motion blur on the train, fluorescent green tint, cinematic, no text.",
          "Close-up of a hand wiping fog off a rainy cafe window to reveal the neon street outside, slow rack focus from glass to street, soft bokeh, cinematic, no text.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "nature",
        text: "Nature and landscape (6 prompts)",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Wide shot of wind sweeping sand over desert dunes at golden hour, slow dolly left, long shadows, warm amber haze, anamorphic, cinematic, no text.",
          "Wide shot of a lighthouse on black rocks as storm waves crash below, locked tripod, dark clouds rolling, spray in the air, desaturated blue, cinematic, no text.",
          "Low wide shot of a tropical waterfall in a misty jungle, slow crane up from the pool to the top of the falls, light rays through leaves, lush green, cinematic, no text.",
          "Medium shot of pink cherry blossom petals falling over a quiet park path, slow push in, soft morning light, pastel tones, shallow depth of field, cinematic, no text.",
          "Wide shot of a snowy log cabin with warm glowing windows at dusk, slow push in, gentle snowfall, cool blue against warm gold, cinematic, no text.",
          "Underwater wide shot of sunlight beams moving over a colorful coral reef with a school of small fish, slow forward drift, turquoise water, cinematic, no text.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "story",
        text: "Story moments with people (6 prompts)",
      },
      {
        type: "paragraph",
        text: "These use generic adults, not real people. Keep the clothing and hair the same across clips if you want them to read as one character.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Medium shot of a young woman in a camel coat turning toward the camera on a city bridge at blue hour, slow orbit, warm streetlamp light, anamorphic, cinematic, no text.",
          "Close-up of an older man's hands opening a worn leather journal by candlelight, slow push in, warm flicker, shallow depth of field, cinematic, no text.",
          "Wide shot of two friends running along the edge of the ocean at sunset, handheld follow, lens flare, golden light, joyful, cinematic, no text.",
          "Medium shot of a chef sprinkling salt over a sizzling pan in a dark kitchen, locked tripod, backlit steam, slow motion, cinematic, no text.",
          "Wide shot of a lone hiker standing on a ridge above clouds at sunrise, slow crane up and back, epic scale, warm pink sky, cinematic, no text.",
          "Close-up of a child's paper boat drifting down a rain gutter, low angle tracking alongside, shallow depth of field, soft overcast light, cinematic, no text.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "scifi",
        text: "Sci-fi and fantasy (6 prompts)",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Wide shot through the round window of a space station as Earth slowly rotates below, locked tripod, soft blue rim light, cinematic, no text.",
          "Medium shot of a glowing magic book opening on its own in a candle-lit library, slow push in, floating dust motes, warm gold light, cinematic, no text.",
          "Low wide shot of a sleek red race car accelerating on a coastal road at dusk, tracking shot alongside, motion blur, orange and violet sky, cinematic, no text.",
          "Wide shot of a giant whale made of light swimming above a night city, slow tilt up, bioluminescent blue, dreamlike, cinematic, no text.",
          "Close-up of a robot hand gently holding a small green sprout, slow rack focus from metal fingers to leaf, soft studio light, cinematic, no text.",
          "Wide shot of floating islands with waterfalls pouring into clouds at sunrise, slow crane forward, fantasy, pastel sky, cinematic, no text.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "ratio",
        text: "16:9 or 9:16?",
      },
      {
        type: "table",
        headers: ["Ratio", "Best for", "How to adjust the prompt"],
        rows: [
          ["16:9", "YouTube, websites, trailers", "Use wide shots, dolly moves, and horizons."],
          ["9:16", "TikTok, Reels, Shorts", "Use medium and close shots, tilt and crane moves, subject centered."],
          ["1:1", "Feed posts, thumbnails", "Center the subject and keep the move small."],
        ],
      },
      {
        type: "paragraph",
        text: "A wide landscape prompt rendered in 9:16 wastes most of the frame on sky and ground. For vertical video, change \"wide shot\" to \"medium shot\", and change \"dolly left\" to \"slow tilt up\" or \"crane up\". The vertical frame rewards vertical motion.",
      },
      {
        type: "heading",
        level: 2,
        id: "fix",
        text: "When a clip comes out wrong",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**The scene melts or morphs.** Remove a second action, slow the camera, and shorten the clip to 5 seconds.",
          "**Random text appears.** Keep \"no text\" at the end and remove words like sign, poster, or label from the scene.",
          "**The camera does nothing.** Put the camera move earlier in the prompt and use a common phrase like \"slow push in\".",
          "**Faces look off.** Use a medium or wide shot instead of a close-up, or start from a still image you already like.",
        ],
      },
      {
        type: "paragraph",
        text: "Want to turn these clips into a finished story? Read [how to make a short film from one character sheet](/blog/character-sheet-short-film) next, or plan a vertical channel with [the faceless Shorts workflow](/blog/faceless-youtube-shorts-with-ai).",
      },
      {
        type: "note",
        title: "Make it yours",
        text: "Change one word in each prompt: the color, the time of day, or the subject. That small change is what makes a clip look like your channel instead of everyone else's copy of the same prompt.",
      },
    ],
  },
  {
    slug: "faceless-youtube-shorts-with-ai",
    title: "Start a Faceless YouTube Shorts Channel with AI: The Full Workflow",
    description:
      "Pick a niche, write a 45-second script, generate a voice and clips, edit in 9:16, and post on a schedule, all without showing your face.",
    excerpt:
      "A step-by-step faceless Shorts workflow: niche, hook, script, AI voice, AI clips, captions, and a posting rhythm you can keep.",
    category: "AI Video",
    date: "2026-10-19",
    readingMinutes: 11,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/faceless-shorts-studio.jpg",
    tags: ["AI Video", "YouTube Shorts", "Creators", "Workflow"],
    content: [
      {
        type: "paragraph",
        text: "A faceless channel is a channel where the story is the star. You write the script, an AI voice reads it, and AI clips or stills carry the picture. It works best for topics people want to learn or feel: history moments, space facts, short stories, tech tips, and calm nature narration. This guide is the full loop, from picking a niche to posting the tenth video. It does not promise views. It gives you a process that lets you publish consistently, which is what every channel that grows has in common.",
      },
      {
        type: "heading",
        level: 2,
        id: "niche",
        text: "Step 1: Pick a niche you can fill for 100 videos",
      },
      {
        type: "paragraph",
        text: "Write down 20 video ideas before you choose. If you cannot reach 20, the niche is too narrow. If every idea could belong to any channel, it is too broad. Good faceless niches have a repeatable shape, so each video feels like part of a series.",
      },
      {
        type: "table",
        headers: ["Niche", "Repeatable shape", "Visual style"],
        rows: [
          ["Space facts", "One surprising fact in 40 seconds", "Planets, stars, slow camera drifts"],
          ["History in a minute", "One moment, one person, one ending", "Painterly stills with slow push-ins"],
          ["Two-sentence horror", "Setup, twist, silence", "Dark rooms, rain, flickering light"],
          ["Tech tips", "Problem, fix, result", "Screen recordings and close-up hands"],
          ["Calm nature", "Place, sound, one line of thought", "Wide landscapes, gentle motion"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "hook",
        text: "Step 2: Write the hook first",
      },
      {
        type: "paragraph",
        text: "The first two seconds decide whether someone keeps watching. Write the hook before the rest of the script. A strong hook makes a promise the video keeps: a question, a surprising number, or the end of the story shown first.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "\"There is a planet where it rains glass, sideways.\"",
          "\"This man was paid to stay awake for 11 days.\"",
          "\"Turn this one setting off and your phone lasts all day.\"",
          "\"The last message on the lighthouse log said only one word.\"",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "script",
        text: "Step 3: A 45-second script template",
      },
      {
        type: "paragraph",
        text: "A narrator speaks about 130 to 150 words per minute. A 45-second Short is roughly 100 words. That is short enough that every sentence has to earn its place.",
      },
      {
        type: "code",
        language: "text",
        filename: "shorts-script-template.txt",
        code: "HOOK (0-3s, 10 words): the surprising line.\nCONTEXT (3-15s, 30 words): where, when, who.\nTURN (15-35s, 45 words): the detail nobody expects.\nPAYOFF (35-42s, 15 words): answer the hook.\nLOOP (42-45s, 5 words): a line that leads back to the start.\n",
      },
      {
        type: "paragraph",
        text: "The loop line is a quiet trick. If the last sentence flows back into the first, viewers often watch twice without noticing, and a rewatch is one of the strongest signals a Short can earn. Ask an AI assistant to draft the script with that template, then rewrite it in your own words. The rewrite is what makes the channel sound like a person instead of a feed.",
      },
      {
        type: "heading",
        level: 2,
        id: "voice",
        text: "Step 4: Generate the voice",
      },
      {
        type: "paragraph",
        text: "Pick one voice and keep it for the whole channel. A consistent voice is your face. Text-to-speech tools such as ElevenLabs let you choose a voice, adjust stability, and export an audio file. Add punctuation to control pace: a comma is a short pause, a full stop is a longer one, and a line break before the payoff gives it weight. For a developer setup that generates voice from code, see [the ElevenLabs voiceover guide](/blog/elevenlabs-voiceover-nextjs).",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Export the voice first. The edit is timed to the voice, not the other way around.",
          "Keep the speed natural. Faster than normal sounds like an ad.",
          "Use only voices you have rights to use. Do not clone a real person's voice without their permission.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "clips",
        text: "Step 5: Make the clips in 9:16",
      },
      {
        type: "paragraph",
        text: "Split the script into 5 to 7 beats and make one visual per beat. Generate a still image first for each beat, then animate only the important ones into 5-second clips. Stills with a slow zoom are fine for the rest. Use vertical-friendly prompts: medium and close shots, the subject centered, and vertical camera moves like tilt up or crane up. The [cinematic prompt pack](/blog/cinematic-ai-video-prompts) has 24 prompts you can adapt.",
      },
      {
        type: "code",
        language: "text",
        filename: "beat-prompt.txt",
        code: "Vertical 9:16, medium shot of a lighthouse keeper's desk with an open logbook and a flickering oil lamp, slow push in, storm outside the window, cold blue and warm amber, cinematic, no text.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "edit",
        text: "Step 6: Edit, caption, and add sound",
      },
      {
        type: "steps",
        items: [
          { title: "Lay the voice on the timeline", text: "Cut each visual to start on the word it illustrates." },
          { title: "Change the picture every 2 to 4 seconds", text: "Motion keeps attention. A still that holds for ten seconds feels like a slideshow." },
          { title: "Add large captions", text: "Most people watch on mute at first. Keep captions in the middle third so the app's buttons do not cover them." },
          { title: "Add quiet music and one sound effect", text: "Music under the voice, never over it. One well-placed sound, like thunder or a click, makes the turn land." },
          { title: "Export 1080×1920", text: "Vertical, 30 frames per second, under 60 seconds." },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "post",
        text: "Step 7: Post on a rhythm you can keep",
      },
      {
        type: "paragraph",
        text: "Three Shorts a week for three months beats twenty Shorts in one week and then silence. Batch the work: write five scripts on one day, generate voices and visuals on the next, edit on the third. Post the same Short to YouTube Shorts, TikTok, and Instagram Reels, and write a title that repeats the hook in plain words. After ten videos, look at which hooks kept people past the first three seconds and make more of that shape.",
      },
      {
        type: "note",
        title: "Stay on the right side of the rules",
        text: "Platforms label and limit content that misleads people. Do not present AI scenes as real news footage, do not use real people's likeness or voice without permission, and use music you have the rights to. Original stories and clearly creative visuals are what last.",
      },
    ],
  },
  {
    slug: "cursor-prompts-that-save-hours",
    title: "12 Cursor Prompts That Save Developers Hours Every Week",
    description:
      "Copy-ready prompts for Cursor and other AI coding agents: explain a repo, fix a failing test, review a diff, write a migration, and more.",
    excerpt:
      "Twelve prompts for real coding work, each with the context it needs and the stopping rule that keeps the agent honest.",
    category: "AI Coding",
    date: "2026-10-19",
    readingMinutes: 10,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/cursor-prompt-library.jpg",
    tags: ["Cursor", "AI Coding", "Prompts", "Productivity"],
    content: [
      {
        type: "paragraph",
        text: "An AI coding agent is only as good as the job description you give it. \"Fix this\" gets a guess. A prompt that names the goal, the files, the constraint, and the way to check the result gets work you can merge. These twelve prompts are the ones worth keeping in a snippet file. Each one has three parts: what to do, what to read first, and when to stop. Paste them into Cursor, Claude Code, or any agent that can read your repo.",
      },
      {
        type: "heading",
        level: 2,
        id: "understand",
        text: "Understand code faster",
      },
      {
        type: "code",
        language: "text",
        filename: "1-explain-repo.txt",
        code: "Explain this repository to a new developer. Read package.json, the top-level folders, and the main entry points first. Give me: what the app does, how a request flows from the route to the data, where config and secrets are read, and the three files I should read first. Do not change any files.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "2-trace-feature.txt",
        code: "Trace how [feature, e.g. the contact form] works end to end. List every file involved in order, with one sentence each about its role. Point out anything that looks unused or duplicated. Do not edit code.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "3-explain-error.txt",
        code: "Here is an error and its stack trace: [paste]. Find the line in this repo where it starts, explain the cause in plain words, and propose the smallest fix. Show the fix as a diff but do not apply it yet.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "fix",
        text: "Fix and change code safely",
      },
      {
        type: "code",
        language: "text",
        filename: "4-failing-test.txt",
        code: "The test [name] is failing. Run it, read the failure, and fix the code under test, not the test, unless the test is clearly wrong. Explain which one you changed and why. Run the test again and stop when it passes.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "5-small-change.txt",
        code: "Make this change: [describe]. Touch as few files as possible. Match the existing style and naming. Do not add new dependencies. When done, run the typecheck and show me the diff.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "6-refactor.txt",
        code: "Refactor [file or function] so it is easier to read, without changing behavior. Keep the public API the same. List the behavior you preserved, and run the existing tests before and after.\n",
      },
      {
        type: "note",
        title: "Always give a stopping rule",
        text: "\"Stop when the test passes\" and \"show me the diff before applying\" turn an open-ended agent into a predictable one. Without a stopping rule, agents tend to keep \"improving\" files you did not ask about.",
      },
      {
        type: "heading",
        level: 2,
        id: "build",
        text: "Build new pieces",
      },
      {
        type: "code",
        language: "text",
        filename: "7-new-component.txt",
        code: "Create a [component] that [does X]. Look at two existing components in components/ first and follow their structure, styling, and prop naming. Make it accessible: labels, keyboard support, and focus states. Use it on [page] so I can see it.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "8-api-route.txt",
        code: "Add an API route at [path] that [does X]. Validate the input, return clear JSON errors with the right status codes, and read secrets from process.env on the server only. Never put a key in client code. Add a short example request I can run with curl.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "9-migration.txt",
        code: "Write a database migration that [adds X]. Make it safe to run on a table that already has data: no locks on large tables, a default for new non-null columns, and a matching down migration. Explain any risk before writing it.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "review",
        text: "Review and ship",
      },
      {
        type: "code",
        language: "text",
        filename: "10-review-diff.txt",
        code: "Review my uncommitted changes like a senior engineer. Look for bugs, security problems, missing error handling, and missing tests. Ignore style nitpicks. Rank findings by severity and quote the exact lines.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "11-write-tests.txt",
        code: "Write tests for [function]. Cover the normal case, edge cases (empty, null, very large), and one failure case. Use the test framework already in this repo. Run them and fix only the tests if they fail for setup reasons.\n",
      },
      {
        type: "code",
        language: "text",
        filename: "12-commit-message.txt",
        code: "Write a commit message for the staged changes. Subject line under 60 characters in the imperative mood. Add a short body only if the reason is not obvious from the diff.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "example",
        text: "One prompt, start to finish",
      },
      {
        type: "paragraph",
        text: "Here is prompt 4 on a real bug. A contact form test fails because the API returns 500 when the subject is empty. The weak version of the request is \"tests are broken, fix them.\" The agent might delete the assertion, loosen the test, or rewrite the whole route. The strong version names the test, says the code is the suspect, and gives a stopping rule.",
      },
      {
        type: "code",
        language: "text",
        filename: "real-example.txt",
        code: "The test \"rejects an empty subject\" in tests/contact.test.ts is failing with a 500. Read app/api/contact/route.ts and the test. Fix the route so an empty subject returns 400 with a JSON error, without changing the test. Run that test and stop when it passes. Show me the diff.\n",
      },
      {
        type: "paragraph",
        text: "With that prompt, the agent reads two files, adds one validation check, runs one test, and shows a five-line diff. You review it in thirty seconds. That is the whole point: a precise prompt makes the result small enough to trust.",
      },
      {
        type: "heading",
        level: 2,
        id: "habits",
        text: "Habits that make every prompt better",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Name files.** \"Look at app/api/contact/route.ts\" saves the agent from guessing and from editing the wrong copy.",
          "**Say what not to do.** No new dependencies, no changes outside this folder, no public environment variables for secrets.",
          "**Ask for a plan on big jobs.** \"Give me a plan first, then wait\" lets you correct the direction before 20 files change.",
          "**Keep project rules in the repo.** Conventions you repeat in every prompt belong in a rules file. See [Cursor rules for Next.js](/blog/cursor-rules-for-nextjs).",
          "**Read the diff.** The agent is fast. You are the reviewer. A minute reading the diff saves an hour debugging production.",
        ],
      },
      {
        type: "paragraph",
        text: "Save these twelve as snippets and adjust the brackets for each task. After a week, you will notice which ones you use daily. Turn those into [project skills](/blog/project-skills-for-coding-agents) so the agent follows the same steps without you pasting them.",
      },
      {
        type: "note",
        title: "The agent writes, you own it",
        text: "Treat AI output like a pull request from a fast new teammate. It is often right, sometimes confidently wrong, and always your responsibility once it is merged.",
      },
    ],
  },
  {
    slug: "photo-to-3d-cartoon-character-ai",
    title: "Turn a Photo into a 3D Cartoon Character with AI (Free Prompt)",
    description:
      "Describe a person's key features, write one 3D animated character prompt, and keep the result consistent across new poses and scenes.",
    excerpt:
      "The prompt and the steps to turn a portrait into a 3D animated-movie style character, then reuse it in new scenes.",
    category: "AI Art",
    date: "2026-10-19",
    readingMinutes: 9,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/photo-to-3d-character.jpg",
    tags: ["AI Art", "3D Character", "Prompts", "Free"],
    content: [
      {
        type: "paragraph",
        text: "The 3D cartoon version of yourself is one of the most shared kinds of AI image, and it is easy to do well once you know what the model needs. The trick is not a magic style word. It is carrying over three or four features that make a face recognizable, then letting the model exaggerate everything else. The image at the top of this page is an example: the left side is an AI-generated portrait of a fictional woman, and the right side is her 3D animated version. Same curly bun, same round glasses, same mustard sweater.",
      },
      {
        type: "note",
        title: "Use photos you have permission to use",
        text: "Make characters of yourself, or of friends and family who said yes. Do not turn strangers or celebrities into characters, and do not use photos of children without a parent's consent.",
      },
      {
        type: "heading",
        level: 2,
        id: "features",
        text: "Step 1: List the features that make the face",
      },
      {
        type: "paragraph",
        text: "Look at the photo and write down what a friend would use to describe this person in one sentence. Those are the anchor features. Most people need only four.",
      },
      {
        type: "table",
        headers: ["Feature", "Example"],
        rows: [
          ["Hair", "Curly dark hair in a loose top bun"],
          ["Face detail", "Round tortoiseshell glasses, freckles, a dimple"],
          ["Signature clothing", "Mustard-yellow chunky knit sweater"],
          ["Expression", "Warm closed-mouth smile, slightly raised eyebrows"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "prompt",
        text: "Step 2: The 3D character prompt",
      },
      {
        type: "paragraph",
        text: "Paste the photo into an image model that accepts a reference image, then use this prompt. Replace the bracketed anchors with your list. If your tool does not accept images, the text alone still works because the anchors carry the likeness.",
      },
      {
        type: "code",
        language: "text",
        filename: "3d-character-prompt.txt",
        code: "Stylized 3D animated movie character based on the reference photo. [Curly dark hair in a loose top bun], [round tortoiseshell glasses], [mustard-yellow chunky knit sweater], [warm smile]. Big expressive eyes, soft rounded features, smooth subsurface skin shading, detailed hair strands, gentle warm studio lighting, soft background blur, high detail render, family-friendly, no text, no logo.\n",
      },
      {
        type: "paragraph",
        text: "Avoid naming a specific movie studio. Describe the look instead: big eyes, soft shapes, subsurface skin, and warm light. You get the same feel, and the result is your own style rather than an imitation of someone's brand.",
      },
      {
        type: "heading",
        level: 2,
        id: "fix",
        text: "Step 3: Fix the three common problems",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**It does not look like them.** Add one more anchor feature, or move the anchors to the start of the prompt so they get more weight.",
          "**It looks too realistic.** Add \"exaggerated proportions, larger eyes, rounder face\" and lower the reference image strength if your tool has that setting.",
          "**It looks too young.** Add the age range, such as \"adult in her late twenties\", and keep adult clothing.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "sheet",
        text: "Step 4: Make a character sheet so it stays consistent",
      },
      {
        type: "paragraph",
        text: "One good image is a profile picture. A character you can reuse needs a sheet: the same character from the front, side, and back on a plain background. Use your best 3D result as the reference image and run this prompt.",
      },
      {
        type: "code",
        language: "text",
        filename: "character-sheet-prompt.txt",
        code: "Character turnaround sheet of the same 3D animated character from the reference image: front view, three-quarter view, side view, and back view, standing in a neutral pose, evenly spaced on a plain light cream background, same hair, glasses, and sweater in every view, soft even studio lighting, no text, no labels.\n",
      },
      {
        type: "paragraph",
        text: "Save the sheet. Every new scene starts by attaching it as the reference. That is how you get the same character in a coffee shop, on a beach, and in a comic strip without it turning into a different person each time. The full method for building a story from a sheet is in [how to make a short film from one character sheet](/blog/character-sheet-short-film).",
      },
      {
        type: "heading",
        level: 2,
        id: "scenes",
        text: "Step 5: Put the character in new scenes",
      },
      {
        type: "code",
        language: "text",
        filename: "scene-prompts.txt",
        code: "Same 3D character from the reference sheet, sitting in a cozy cafe by a rainy window, holding a mug with both hands, warm lamp light, soft bokeh, 16:9, no text.\n\nSame 3D character from the reference sheet, walking on a beach at sunset with sandals in one hand, wind in her hair, golden light, 9:16, no text.\n\nSame 3D character from the reference sheet, typing on a laptop at a desk covered with sticky notes, focused expression, night city outside, 1:1, no text.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "styles",
        text: "Swap the style, keep the person",
      },
      {
        type: "paragraph",
        text: "Once the anchor features work, you can change only the style line and keep the rest of the prompt. The person stays recognizable because the anchors did not change. Try these replacements for the style sentence:",
      },
      {
        type: "table",
        headers: ["Style", "Replace the style sentence with"],
        rows: [
          ["Clay figure", "Handmade stop-motion clay figure, visible thumbprints, matte texture, miniature set lighting"],
          ["Collectible toy", "Vinyl collectible toy figure, glossy plastic, simple shapes, product photo on a pastel backdrop"],
          ["Anime", "2D anime character illustration, clean line art, cel shading, soft gradient sky background"],
          ["Video game hero", "Stylized 3D game character, hand-painted textures, heroic pose, rim light"],
          ["Watercolor", "Loose watercolor portrait, soft paper texture, gentle color bleeds, white margin"],
        ],
      },
      {
        type: "paragraph",
        text: "Make a set of three styles of the same person and post them together. A grid of versions invites people to pick a favorite in the comments, which is exactly the kind of conversation that helps a post travel further.",
      },
      {
        type: "heading",
        level: 2,
        id: "share",
        text: "Step 6: Ideas that people love to share",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "A before-and-after split of the photo and the character, like the cover of this guide.",
          "The character doing your real job: coding, cooking, teaching, driving.",
          "A family or team set where everyone gets a character in the same style.",
          "A four-panel comic of a small daily moment, using the sheet for every panel.",
          "A short animated clip: animate one scene into 5 seconds with a gentle camera push. The [cinematic prompt pack](/blog/cinematic-ai-video-prompts) shows how to phrase the motion.",
        ],
      },
      {
        type: "note",
        title: "Label it as AI",
        text: "When you post, say the image is AI-generated. People enjoy the transformation more when they know how it was made, and many platforms ask for the label anyway.",
      },
    ],
  },
];
