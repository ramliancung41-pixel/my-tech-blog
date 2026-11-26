import type { Post } from "../posts";

export const codingGuides: Post[] = [
  {
    slug: "cursor-rules-for-nextjs",
    title: "Write Cursor Rules That Keep a Next.js Repo Consistent",
    description:
      "Add project rules for the App Router, server-only secrets, and file layout so an AI assistant follows the repo you actually have.",
    excerpt:
      "How to write Cursor rules that describe a Next.js repo's real conventions, without turning the rules file into a novel.",
    category: "AI Coding",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/cursor-rules-editor.jpg",
    tags: ["Cursor", "Next.js", "Rules", "AI Coding"],
    content: [
      {
        type: "paragraph",
        text: "An AI coding assistant will invent a pages router, a new UI library, and a public environment variable for a secret if you do not tell it how this repo works. Cursor rules are that note, checked in with the code. They are not a style sermon. A useful rule says where files go, which APIs this version of Next.js expects, and which mistakes the team has already made. A rule that restates the documentation of React will be ignored, or worse, followed instead of the local pattern.",
      },
      {
        type: "paragraph",
        text: "Keep rules short enough that a person will still read them when they change. Point at real files. Name the things that are forbidden because they broke production, not because they are unfashionable. Update the rule in the same change that updates the convention. A rule that describes last quarter's folder layout is how the assistant confidently edits the wrong tree.",
      },
      {
        type: "heading",
        level: 2,
        id: "where",
        text: "Put rules next to the code they govern",
      },
      {
        type: "paragraph",
        text: "Project rules live in .cursor/rules as markdown files. Give each file a narrow job: routing, data, or secrets. A single RULE.md that covers the whole company will not be applied with any precision. Use a description a teammate understands, and globs so a rule about route handlers is in context when a route handler is open. Always-on rules should be the short list that is true in every file.",
      },
      {
        type: "code",
        language: "md",
        filename: ".cursor/rules/app-router.mdc",
        code: "---\ndescription: App Router conventions for this Next.js repo\nglobs: app/**/*.{ts,tsx}\nalwaysApply: false\n---\n\n- This repo uses the App Router. Do not add pages/.tsx routes.\n- Route params are a Promise. Await them.\n- Read request data in Server Components or route handlers.\n- Do not add a new UI kit. Use the components already in components/.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "say",
        text: "Write rules as decisions",
      },
      {
        type: "paragraph",
        text: "Each bullet should be something a reviewer could check. \"Be clean\" is not checkable. \"Do not put service-role keys in a file that starts with use client\" is checkable. Prefer the positive form when it names a file, and the prohibition when the cost of the mistake is high. Three to seven bullets per file is enough. If you need more, you need a second rule file.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Name the framework version's sharp edge. On this codebase, params and searchParams are promises.",
          "Name the folder for a new component, a new post, and a new route.",
          "Name the environment variables that are allowed in the browser. Everything else is server-only.",
          "Name the command that verifies a change, such as the production build, if the agent is expected to run it.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "secrets",
        text: "A rule for secrets",
      },
      {
        type: "paragraph",
        text: "Assistants love to be helpful by inlining a key \"just for the example.\" Forbid that in a rule that is always applied. Tell the assistant to read process.env on the server and to stop when the variable is missing, rather than inventing a fallback string that looks like a real token. Examples in blog posts can show the name of a variable. They should not show a value.",
      },
      {
        type: "code",
        language: "md",
        filename: ".cursor/rules/secrets.mdc",
        code: "---\ndescription: Secrets stay on the server\nalwaysApply: true\n---\n\n- Never commit API keys, tokens, or connection strings.\n- Never prefix a secret with NEXT_PUBLIC_.\n- If a task needs a key that is not in the environment, stop and ask. Do not invent one.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "maintain",
        text: "Keep the rules true",
      },
      {
        type: "steps",
        items: [
          {
            title: "Add a rule when a mistake repeats",
            text: "The second time an assistant creates a pages router file, write the rule. The first time, just fix it.",
          },
          {
            title: "Link to an example file",
            text: "\"Follow app/blog/[slug]/page.tsx\" is more accurate than a paragraph about dynamic routes.",
          },
          {
            title: "Delete stale bullets",
            text: "A rule about a library you removed will be followed. Review rules when you review dependencies.",
          },
          {
            title: "Do not paste your whole style guide",
            text: "Formatting belongs in the formatter. Rules are for choices the formatter cannot see.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Rules do not replace review. They shift the assistant toward the repo you have so the review is about the behavior, not about a random file location. If a rule and the code disagree, fix one of them in the same pull request. Leaving both is how the next session \"helpfully\" rewrites the code back to the old rule.",
      },
      {
        type: "heading",
        level: 2,
        id: "bad-rule",
        text: "A rule you should delete",
      },
      {
        type: "paragraph",
        text: "\"Always write clever, production-grade, future-proof code\" will be followed as permission to add a factory, a new folder, and a dependency for a one-line fix. Replace it with the decision you actually mean. For a Next.js blog that stores posts in one module, the decision is: add a post object, do not invent a CMS, do not add an authentication library for a guide that is only documentation. Negative examples help. One line that says \"do not create app/pages\" prevents a class of edits that a paragraph about clean architecture does not. If you cannot explain a bullet to a new teammate in one sentence, it is not ready to be a rule. Read the file the way you would read a pull request. The rules that survive are the ones you would be glad the assistant saw.",
      },
      {
        type: "note",
        title: "Local conventions",
        text: "Write rules for the repository you are editing. The samples above match an App Router project like this one. They are not a global Cursor configuration.",
      },
    ],
  },
  {
    slug: "prompt-engineering-for-code-review",
    title: "Prompt Engineering for a Code Review That Finds Real Bugs",
    description:
      "Ask an AI reviewer for specific failure modes, with the diff and the invariant, instead of a generic look at this code.",
    excerpt:
      "How to prompt a code review so the model checks invariants, security boundaries, and missing tests.",
    category: "AI Coding",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/prompt-engineering-review.jpg",
    tags: ["Prompt Engineering", "Code Review", "AI Coding", "Quality"],
    content: [
      {
        type: "paragraph",
        text: "\"Review this code\" is a request for a summary and a compliment. The model will tell you the function is clear, suggest a rename, and miss the missing auth check. A review prompt has to name the failure you care about, paste the diff rather than the whole repository, and say what must remain true after the change. You are not asking for a vibe. You are asking a careful reader to try to break one claim.",
      },
      {
        type: "paragraph",
        text: "Use the assistant as a second pass after you already understand the change. It is good at spotting a branch you did not test, a null you assumed, and a secret that slipped into a log. It is bad at knowing your product's politics, your on-call reality, and whether a TODO is load-bearing. Keep those decisions with a human. Put the mechanical claims in the prompt.",
      },
      {
        type: "heading",
        level: 2,
        id: "claim",
        text: "State the claim the diff makes",
      },
      {
        type: "paragraph",
        text: "Before you ask for bugs, write one sentence the author believes. \"A signed-out user cannot read another account's invoice.\" \"This action rejects a budget above one million.\" The review then has a job: find an input that makes the sentence false. Without that sentence, every comment is optional style.",
      },
      {
        type: "code",
        language: "text",
        filename: "review-prompt.txt",
        code: "Review this diff against one claim: a signed-out caller cannot create a project.\n\nLook only for:\n- missing authentication or authorization\n- validation that trusts the client\n- error paths that still write\n- secrets or raw provider errors returned to the client\n\nIgnore naming and formatting. Quote the line you do not trust and say the input that breaks it. If you cannot break the claim, say so.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "context",
        text: "Give the diff and the boundary",
      },
      {
        type: "paragraph",
        text: "Paste the changed function and the type of its input. Paste the caller if the bug is likely at the boundary. Do not paste node_modules, lockfiles, or a generated client. Tell the model which framework assumptions are real: params are promises, this route is a Server Action, the anon key is public. A review that \"fixes\" a Server Component by adding useEffect has not seen the constraint.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Include the invariant in the first lines. Models weight the start of the prompt.",
          "List the bug classes you want. Security, data loss, and broken error paths beat style.",
          "Forbid drive-by refactors. A review that rewrites the file hides the one real note.",
          "Ask for a concrete input. \"Might be null\" is weaker than \"formData.get returns null when the field is omitted.\"",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "rounds",
        text: "Ask in rounds, not in a pile",
      },
      {
        type: "paragraph",
        text: "One round for security and authorization. A second round for failure handling. A third, only if you need it, for tests that would lock the claim. When you ask for everything at once you get a list of ten nits and the auth bug is item eight. Stop when the comments are about taste. Taste is a human conversation.",
      },
      {
        type: "table",
        headers: ["Round", "Ask", "Reject"],
        rows: [
          ["1", "Who can call this, and what proves it?", "Rename suggestions"],
          ["2", "What happens when the dependency fails?", "A new architecture"],
          ["3", "Which test would fail if the claim broke?", "Tests for getters that only return a field"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "check",
        text: "Check the finding before you change code",
      },
      {
        type: "paragraph",
        text: "A confident paragraph is not a bug. Reproduce it. If the model says the action is unauthenticated, find the function that was supposed to check the session and see if it is actually called. If you cannot reproduce the issue, say so in the review thread and move on. Applying every suggestion is how a safe function grows a useless abstraction and a new dependency.",
      },
      {
        type: "paragraph",
        text: "Do not paste production data, customer rows, or live keys into the prompt to \"make the review realistic.\" A synthetic FormData payload is enough. If the bug only appears with a real token, you have a logging problem as well as a review problem. Strip secrets before you ask.",
      },
      {
        type: "heading",
        level: 2,
        id: "habit",
        text: "Make the good prompt the default",
      },
      {
        type: "paragraph",
        text: "Save the three-round prompt in the repo's contributor notes. Change the claim per pull request. The rest can stay. Teams that rewrite the prompt from scratch each time slide back to \"review this.\" The value is the constraint: one claim, a diff, a bug class, and a request to quote the line. The model is a reviewer with a checklist. You still merge.",
      },
      {
        type: "heading",
        level: 2,
        id: "example",
        text: "A finding worth keeping",
      },
      {
        type: "paragraph",
        text: "Useful output looks like this: the line that returns the signed URL is reachable without requireUser when the id is passed as a query string, and the input that proves it is a request with no cookie. You can write a test or a curl for that. Useless output looks like this: consider extracting a helper for readability. Apply the first, decline the second, and tell the model which class of comment you will not take so the next round stays on the claim. If three rounds produce only style, the diff may actually be fine. Say that out loud. An endless review is not higher quality. It is a way to avoid merging. The prompt worked if it either produced a bug you could reproduce or gave you confidence to stop.",
      },
      {
        type: "note",
        title: "A second reader",
        text: "An AI review does not replace the person who owns the system. Use it to hunt the claim you wrote down, then reproduce anything it reports.",
      },
    ],
  },
  {
    slug: "project-skills-for-coding-agents",
    title: "How to Write a Project Skill an AI Coding Agent Will Follow",
    description:
      "Package a repeated workflow into a skill file with a clear trigger, the steps, and the files the agent should read first.",
    excerpt:
      "Turn a repeated repo workflow into a skill: when it applies, which files to read, and when to stop.",
    category: "AI Coding",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/agent-skill-files.jpg",
    tags: ["AI Agents", "Skills", "Cursor", "Workflow"],
    content: [
      {
        type: "paragraph",
        text: "Rules tell an assistant what is always true. A skill tells it how to do one job that comes up often: add a blog post, cut a release, triage a failing check. If you explain that job in chat every Monday, write it down once. A skill is a markdown file with a name, a description that says when to use it, and steps that point at real files. The agent can load it when the request matches, instead of reconstructing your taste from a vague prompt.",
      },
      {
        type: "paragraph",
        text: "A skill that tries to be the entire engineering handbook will not be followed. Narrow the trigger. \"Use this when adding a guide to lib/posts.ts\" is a trigger. \"Use this when writing code\" is a trap. The description should contain the words a person actually types, because that is how the skill gets selected.",
      },
      {
        type: "heading",
        level: 2,
        id: "file",
        text: "The file is the whole interface",
      },
      {
        type: "paragraph",
        text: "Put SKILL.md in a folder named for the job. The front matter needs a name and a description. The body is the procedure. Link to the files the agent must read before it edits. Tell it what done looks like. Tell it what to do when a fact is missing, which is usually to stop and ask, not to invent a publisher id, a price, or a user.",
      },
      {
        type: "code",
        language: "md",
        filename: "skills/new-guide/SKILL.md",
        code: "---\nname: new-guide\ndescription: Add a technical guide to the Next.js blog in lib/posts.ts. Use when the user asks for a new post, guide, or article.\n---\n\n1. Read lib/posts.ts and match the existing Post fields.\n2. Add the post at the top of the array. Do not delete older posts.\n3. Put a new cover in public/images. Do not reuse a cover that is already on another post.\n4. Keep code samples free of real API keys.\n5. Stop when the slug renders. Do not deploy unless the user asked.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "steps",
        text: "Steps an agent can execute",
      },
      {
        type: "paragraph",
        text: "Each step should be an action with an object. \"Read this file.\" \"Edit that function.\" \"Run this command.\" \"Consider the architecture\" is not a step. If a step depends on a fact only the user knows, say so and stop. Skills that tell the agent to guess the missing fact are how the wrong account gets an email integration.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Open with the files to read. Agents that edit before reading will mimic a different framework.",
          "Name the verify command. A skill that ends at \"save the file\" leaves the broken page for the user.",
          "Name the forbidden shortcut. For this blog, that includes inventing secrets and deploying from the parent folder.",
          "Keep the skill updated when the file layout changes. A skill that points at a deleted path is worse than no skill.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "split",
        text: "Split skills the way you split functions",
      },
      {
        type: "paragraph",
        text: "A new-guide skill should not also explain how to buy a domain. If two requests share a preamble and diverge, they are two skills with a sentence of shared context, or one skill with a branch that is still short. You should be able to read the file in a couple of minutes. If you cannot, the agent will sample it and miss the one line that mattered.",
      },
      {
        type: "table",
        headers: ["Put it in a skill", "Leave it out"],
        rows: [
          ["A workflow you repeat", "A one-off migration you will never run again"],
          ["File paths and commands", "A history of why the company exists"],
          ["The definition of done", "Every possible edge case written as prose"],
          ["When to stop and ask", "A prompt that says to be creative"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "try",
        text: "Try the skill on a real request",
      },
      {
        type: "paragraph",
        text: "After you write it, ask for the job in a fresh session without extra hints. Watch which files get opened. If the agent skips the step that says to read the post type, the step is too far down or the description did not match the way you asked. Fix the skill, do not add a longer chat preamble. The test of a skill is a session that did not need you to repeat yourself.",
      },
      {
        type: "paragraph",
        text: "Review the skill like code. It can send an agent to run commands and edit files. A vague \"clean up the repo\" skill is permission to delete things you did not mean. Prefer skills that add or update a known path. When a skill is wrong, you will feel it as a confident edit in the wrong file. That is the signal to tighten the trigger, not to stop writing things down.",
      },
      {
        type: "heading",
        level: 2,
        id: "place",
        text: "Store it where the next session can see it",
      },
      {
        type: "paragraph",
        text: "A skill that lives in a chat transcript helps one afternoon. A skill in the project helps the next person and the next agent session. Keep it beside the repo conventions, and mention it in the contributor notes in one line so humans know it exists. Do not duplicate the same steps in a rule and a skill and a README paragraph that can drift. The skill owns the procedure. The README can link to it. When the procedure changes, change the skill in the same commit as the code it describes. A new-guide skill that still says posts live in a markdown folder you deleted will create that folder again. That is the failure mode to test: ask for the job after the layout change, and see whether the agent follows the file or your memory.",
      },
      {
        type: "note",
        title: "One job",
        text: "A skill is a procedure for a repeated task. Keep the description specific, point at real files, and tell the agent when to stop.",
      },
    ],
  },
  {
    slug: "stream-ai-text-nextjs-route",
    title: "Stream Model Output from a Next.js Route Handler",
    description:
      "Proxy a streaming model response through a Next.js route so the browser can render tokens as they arrive.",
    excerpt:
      "How a Next.js route handler forwards a streamed model response without buffering the whole answer.",
    category: "AI Coding",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/streaming-ai-route.jpg",
    tags: ["Next.js", "Streaming", "Route Handlers", "AI"],
    content: [
      {
        type: "paragraph",
        text: "A model that takes twenty seconds to answer feels frozen if your server waits for the last token before it sends the first byte. Streaming means you forward chunks as the provider sends them. The browser can paint the paragraph while the rest is still generating. In the App Router, a route handler can return a Response whose body is a stream. You do not have to buffer the provider's reply into a string first.",
      },
      {
        type: "paragraph",
        text: "Keep the provider key on the server. The browser calls your route. Your route checks the user, checks the size of the prompt, calls the provider with stream set to true, and returns the upstream body. If you buffer with await upstream.text(), you have built a slow non-streaming proxy and paid the latency you meant to avoid.",
      },
      {
        type: "heading",
        level: 2,
        id: "route",
        text: "Forward the body",
      },
      {
        type: "paragraph",
        text: "The exact JSON differs by provider. The shape of the route does not. You POST to your handler, the handler POSTs to the provider, and the handler returns upstream.body with the content type the client expects. For many chat APIs that is text/event-stream. Do not set a content length. You do not know it yet.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/chat/route.ts",
        code: "export const maxDuration = 60;\n\nexport async function POST(request: Request) {\n  const { prompt } = await request.json();\n  if (typeof prompt !== \"string\" || prompt.length < 1 || prompt.length > 8000) {\n    return Response.json({ error: \"Prompt length is out of range.\" }, { status: 400 });\n  }\n\n  const upstream = await fetch(\"https://api.openai.com/v1/responses\", {\n    method: \"POST\",\n    headers: {\n      Authorization: \"Bearer \" + process.env.OPENAI_API_KEY,\n      \"Content-Type\": \"application/json\",\n    },\n    body: JSON.stringify({\n      model: process.env.OPENAI_MODEL,\n      input: prompt,\n      stream: true,\n    }),\n  });\n\n  if (!upstream.ok || !upstream.body) {\n    return Response.json({ error: \"Model request failed.\" }, { status: 502 });\n  }\n\n  return new Response(upstream.body, {\n    headers: {\n      \"Content-Type\": \"text/event-stream; charset=utf-8\",\n      \"Cache-Control\": \"no-cache, no-transform\",\n    },\n  });\n}\n",
      },
      {
        type: "paragraph",
        text: "Confirm the provider path and the body fields in the current docs. The Responses API and the older chat completions API do not take the same JSON. The model id comes from the environment so you can change it without editing the route. If OPENAI_API_KEY is missing, fail the request. A fallback to a fake completion will be mistaken for a working product.",
      },
      {
        type: "heading",
        level: 2,
        id: "client",
        text: "Read the stream in the browser",
      },
      {
        type: "paragraph",
        text: "fetch returns a body you can read with getReader. Decode chunks as UTF-8 and append them. If the provider speaks server-sent events, split on blank lines and parse the data field. Show a stop button that aborts an AbortController. A stream with no cancel is a tab that keeps spending quota after the user has left.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/read-stream.ts",
        code: "export async function readTextStream(response: Response, onChunk: (text: string) => void) {\n  const reader = response.body?.getReader();\n  if (!reader) throw new Error(\"No stream\");\n  const decoder = new TextDecoder();\n\n  while (true) {\n    const { value, done } = await reader.read();\n    if (done) break;\n    onChunk(decoder.decode(value, { stream: true }));\n  }\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "guard",
        text: "Guard the route",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Require a session. An open route is an open bill.",
          "Limit prompt length and request rate. Streaming does not make abuse cheaper.",
          "Do not log the full prompt if it can contain private source code from a customer.",
          "Map provider errors to a short message. Forwarding the raw body can leak account details.",
          "Set maxDuration on platforms that kill long functions, and still tell the user when you hit it.",
        ],
      },
      {
        type: "paragraph",
        text: "Caching a streamed completion is usually wrong. The answer depends on the prompt, and a cached stream can be half an event. Send no-store or no-cache. If you want to save the final text, write it after the stream ends, on the server, under the user's id. Do not cache it on a shared CDN URL.",
      },
      {
        type: "heading",
        level: 2,
        id: "fail",
        text: "Failure looks like silence",
      },
      {
        type: "paragraph",
        text: "The ugly failures are a 200 status with an error event inside the stream, a proxy that buffers despite your headers, and a client that waits for the stream to close before it renders. Test with a short prompt and watch the first paint. Then test with the provider key removed and confirm the user sees a 502, not an infinite spinner. Streaming is a transport. The product is still a request that can fail.",
      },
      {
        type: "heading",
        level: 2,
        id: "buffer",
        text: "Proxies will try to buffer you",
      },
      {
        type: "paragraph",
        text: "A platform, a compression middleware, or a well-meaning helper can collect the stream and send it at the end. If the first token arrives only when the model finishes, something in the path is buffering. Disable compression for that route if your host applies it by default. Avoid wrapping upstream.body in a function that reads it to a string for logging. Log the status and the duration, not the tokens. On the client, render inside the read loop and confirm in the network panel that the response arrives in chunks. A single chunk named \"the whole essay\" means you are not streaming yet, even if the code mentions a stream. Fix that before you add a token counter or a fancy cursor. The feature is the early byte.",
      },
      {
        type: "note",
        title: "Keys and endpoints",
        text: "OPENAI_API_KEY and OPENAI_MODEL stay on the server. Confirm the provider URL before you ship. This blog does not expose a chat route.",
      },
    ],
  },
];
