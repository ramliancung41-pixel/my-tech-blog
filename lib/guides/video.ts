import type { Post } from "../posts";

export const videoGuides: Post[] = [
  {
    slug: "async-multilanguage-voiceover-pipeline-nextjs",
    title: "How I Built an Automated Multi-Language Voiceover Pipeline in Next.js Without Blocking Serverless Routes",
    description:
      "A first-person breakdown of splitting scripts, returning a jobId in under 1.5 seconds, and polling TTS status so ElevenLabs voiceovers never time out a Next.js serverless route.",
    excerpt:
      "How I stopped waiting on TTS inside one request: chunk speaker turns, start a job, poll status, stitch audio off the request path.",
    category: "AI Video",
    date: "2026-12-14",
    readingMinutes: 9,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/elevenlabs-voiceover-desk.jpg",
    coverAlt: "Desk setup with headphones and audio waveform notes for a voiceover pipeline",
    tags: ["Next.js", "ElevenLabs", "Voice", "Serverless", "AI Video"],
    content: [
      {
        type: "paragraph",
        text: "I hit the timeout wall the first time I tried to generate a three-language voiceover from a Next.js route. The browser sent the script, my handler waited on an LLM rewrite, then ElevenLabs, then a stitch step. The whole chain ran 12 to 25 seconds. On Vercel Hobby that is long enough for a function to die, and long enough for a mobile fetch to look dead. The page sat there. Then it failed. Then I retried. Then I burned more of the same quota.",
      },
      {
        type: "paragraph",
        text: "That work belongs in my studio app, not in a request the user is staring at. Multi-speaker dialogue plus translation plus TTS plus stitching is a job. Jobs need an id, a status, and a file URL at the end. This is the pipeline I actually run now on codeandbuild.tech.",
      },
      {
        type: "heading",
        level: 2,
        id: "why-sync-failed",
        text: "Why the synchronous route failed",
      },
      {
        type: "paragraph",
        text: "The first version did everything in `POST /api/voice`. I pasted the full translated paragraph into ElevenLabs. Two speakers. No split. The API either rate-limited the huge payload or took so long that the serverless function timed out before I could even write the MP3. I also kept audio buffers in memory between speakers. When two jobs overlapped, the process used too much RAM and the stitch never finished.",
      },
      {
        type: "paragraph",
        text: "Splitting chunks fixed both problems. Shorter TTS calls stay under the provider's sweet spot. Each speaker turn becomes its own small buffer. I write those buffers to object storage as they finish, then stitch from disk or storage, not from one giant in-memory blob. Timeouts dropped because the HTTP request no longer waited for the last speaker to finish talking.",
      },
      {
        type: "heading",
        level: 2,
        id: "pipeline",
        text: "The three stages I actually ship",
      },
      {
        type: "paragraph",
        text: "The pipeline is boring on purpose. Boring is what keeps a free-tier function alive.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Script segmentation",
            text: "I split the formatted script into speaker turns and cap each chunk under 500 characters so TTS latency stays low and a failed chunk can retry alone.",
          },
          {
            title: "Asynchronous queue handoff",
            text: "`POST /api/voice/start` validates the script, writes a job row, and returns a jobId in under 1.5 seconds. The worker does the slow work.",
          },
          {
            title: "Storage and polling",
            text: "`GET /api/voice/status?jobId=...` returns progress, a stage label, and the final MP3 or WAV URL once stitch is done. The browser polls. It does not hold one long fetch.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "chunking",
        text: "Split speaker turns before any TTS call",
      },
      {
        type: "paragraph",
        text: "I run this after the LLM has labeled speakers. If a turn is still a wall of text, I split on sentence boundaries until each piece is under 500 characters. I never send a 2,000-character paragraph to TTS. That is how I learned the first version failed.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/voice/chunk-script.ts",
        code: `export type SpeakerTurn = {
  speaker: string;
  text: string;
};

const MAX_CHARS = 500;

export function chunkSpeakerTurns(turns: SpeakerTurn[]): SpeakerTurn[] {
  const chunks: SpeakerTurn[] = [];

  for (const turn of turns) {
    const sentences = turn.text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [turn.text];
    let buffer = "";

    for (const sentence of sentences) {
      const next = (buffer + " " + sentence).trim();
      if (next.length > MAX_CHARS && buffer) {
        chunks.push({ speaker: turn.speaker, text: buffer.trim() });
        buffer = sentence.trim();
      } else {
        buffer = next;
      }
    }

    if (buffer.trim()) chunks.push({ speaker: turn.speaker, text: buffer.trim() });
  }

  return chunks;
}
`,
      },
      {
        type: "paragraph",
        text: "Keeping the speaker name on every chunk lets me pick the right ElevenLabs voice id later. A narrator and a guest never share a chunk. That also makes a failed retry cheap: I only regenerate the chunk that died.",
      },
      {
        type: "heading",
        level: 2,
        id: "start",
        text: "Return a jobId instead of waiting on TTS",
      },
      {
        type: "paragraph",
        text: "`/api/voice/start` does three things and then it is done: check the payload, persist the job, kick the worker. I keep the handler short so the function returns in well under 1.5 seconds even on a cold start. The worker can be a second route, a queue consumer, or a cron that drains pending jobs. The start route never calls ElevenLabs.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/voice/start/route.ts",
        code: `import { NextResponse } from "next/server";
import { chunkSpeakerTurns } from "@/lib/voice/chunk-script";
import { createVoiceJob } from "@/lib/voice/jobs";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    script?: string;
    voices?: Record<string, string>;
  };

  if (!body.script?.trim()) {
    return NextResponse.json({ error: "script is required" }, { status: 400 });
  }

  const jobId = crypto.randomUUID();
  const turns = chunkSpeakerTurns(
    body.script
      .split("\\n")
      .map((line) => {
        const match = line.match(/^([A-Za-z0-9 _-]+):\\s*(.+)$/);
        return match
          ? { speaker: match[1].trim(), text: match[2].trim() }
          : { speaker: "Narrator", text: line.trim() };
      })
      .filter((turn) => turn.text),
  );

  await createVoiceJob({
    jobId,
    status: "queued",
    progress: 0,
    turns,
    voices: body.voices ?? {},
  });

  return NextResponse.json({ jobId, chunks: turns.length }, { status: 202 });
}
`,
      },
      {
        type: "paragraph",
        text: "I return 202 on purpose. The client knows the job exists and should poll. If I waited for audio here I would be back on the timeout path.",
      },
      {
        type: "heading",
        level: 2,
        id: "status",
        text: "Poll status until the stitched URL exists",
      },
      {
        type: "paragraph",
        text: "The worker updates progress after each chunk. When every chunk is on storage, it stitches, writes the master file, and marks the job done. The status route only reads. It never synthesizes audio. That is the whole trick for serverless: the expensive work is off the request the user waits on.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/voice/status/route.ts",
        code: `import { NextResponse } from "next/server";
import { getVoiceJob } from "@/lib/voice/jobs";

export type VoiceStatus = {
  jobId: string;
  status: "queued" | "synthesizing" | "stitching" | "done" | "failed";
  progress: number; // 0-100
  stage: string;
  audioUrl?: string;
  error?: string;
};

export async function GET(request: Request) {
  const jobId = new URL(request.url).searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json({ error: "jobId is required" }, { status: 400 });
  }

  const job = await getVoiceJob(jobId);
  if (!job) {
    return NextResponse.json({ error: "job not found" }, { status: 404 });
  }

  const payload: VoiceStatus = {
    jobId: job.jobId,
    status: job.status,
    progress: job.progress,
    stage: job.stage,
    audioUrl: job.audioUrl,
    error: job.error,
  };

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
`,
      },
      {
        type: "paragraph",
        text: "On the client I poll every 800 to 1200 ms. I stop on `done` or `failed`. I also stop if the page unmounts. That keeps idle tabs from hammering Redis or the database.",
      },
      {
        type: "heading",
        level: 2,
        id: "checklist",
        text: "What has to be true before I call this production",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Start route returns a jobId in under 1.5 seconds.",
          "No TTS call lives in the start handler.",
          "Every chunk is under 500 characters and tagged with a speaker.",
          "Chunk audio is written to object storage, not held as one in-memory buffer.",
          "Status route is read-only and sets Cache-Control: no-store.",
          "A failed chunk can retry without regenerating the whole script.",
          "The stitched file URL is the only thing the video editor needs.",
        ],
      },
      {
        type: "note",
        title: "Keys stay on the server",
        text: "The browser never sees the ElevenLabs key. Start and status routes talk to storage. The worker is the only place that calls TTS.",
      },
      {
        type: "heading",
        level: 2,
        id: "multi-language",
        text: "How translation fits without stretching the request",
      },
      {
        type: "paragraph",
        text: "Translation is another job, or an earlier stage of the same job. I do not translate five languages inside `/api/voice/start`. I either accept already translated scripts, or I start a translate job first and feed each locale into its own voice job. That keeps one voice job small: one language, one set of voices, one stitched file. If Spanish fails, English is already done.",
      },
      {
        type: "paragraph",
        text: "For the earlier localization work on this site I already treat subtitles as their own pipeline. Voice is the same idea with bigger files. See the [subtitle localization guide](/blog/ai-video-localization-automated-subtitles-2026) if you still need timed captions next to the audio.",
      },
      {
        type: "heading",
        level: 2,
        id: "improve",
        text: "What I Would Improve Next",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Move the worker onto a real queue with retry backoff instead of a fire-and-forget fetch after start.",
          "Store per-chunk durations so the video timeline can snap captions without guessing.",
          "Add a cheap checksum on the script so a duplicate start reuses the finished MP3.",
          "Surface provider rate-limit errors in the status payload with a retryAfter hint.",
          "Keep a dead-letter list of chunks that failed three times so I can fix bad pronunciation by hand.",
        ],
      },
      {
        type: "paragraph",
        text: "The lesson is small. Do not make a serverless route sit through LLM formatting, TTS, and stitching. Cut the script into short speaker turns, hand the work to a job, poll until the file exists. Once I did that, the 12 to 25 second wait stopped being a timeout and became a progress bar. That is the version I can ship without watching Hobby logs for killed functions.",
      },
    ],
  },
  {
    slug: "ai-video-localization-automated-subtitles-2026",
    title:
      "How AI Video Localization and Automated Subtitles Are Transforming Content Creation in 2026",
    description:
      "Learn how AI speech recognition and automated subtitle translation help creators localize videos for global audiences in 2026 without manual editing.",
    excerpt:
      "How speech recognition, neural translation, and automated subtitle rendering turn one video into many languages without a full localization team.",
    category: "AI & Video Automation",
    date: "2026-11-29",
    readingMinutes: 8,
    featured: true,
    author: "Ram Lian Cung",
    coverImage:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    coverAlt:
      "Modern creator workstation displaying an AI multilingual video subtitle editor timeline",
    tags: ["AI Video", "Subtitles", "Localization", "Creators", "Translation"],
    content: [
      {
        type: "paragraph",
        text: "For most of the last two decades, video localization meant hiring translators, booking a studio for voice talent, and paying an editor to burn captions frame by frame. A single twenty-minute tutorial could take weeks and thousands of dollars to ship in three languages. Smaller creators either stayed in one language or uploaded raw machine captions that viewers muted after ten seconds. Language was not a soft preference. It was a hard wall around distribution.",
      },
      {
        type: "paragraph",
        text: "In 2026 that wall is thinner. Multimodal AI can listen to a soundtrack, detect the spoken language, draft timed captions, translate them with context, and render readable overlays in a single pass that often finishes in minutes rather than days. The picture at the top of this page is the everyday setup now: a creator desk, a timeline, and tools that treat speech, text, and video as one pipeline instead of three disconnected jobs. This guide explains why subtitles still matter, how modern localization pipelines work, and how to keep automated captions looking professional.",
      },
      {
        type: "heading",
        level: 2,
        id: "why-subtitles",
        text: "Why Subtitles Are Essential for Modern Video Reach",
      },
      {
        type: "paragraph",
        text: "Subtitles are not a courtesy track for people who forgot headphones. They are distribution infrastructure. Platforms, phones, and search engines all reward videos that can be understood without relying on audio alone.",
      },
      {
        type: "heading",
        level: 3,
        id: "silent-mobile",
        text: "Silent mobile browsing",
      },
      {
        type: "paragraph",
        text: "Most Shorts, Reels, and feed videos start muted. If the first three seconds have no readable text, a large share of viewers swipe away before they ever hear your voice. Burned-in or soft captions turn a muted scroll into a complete pitch. Creators who treat captions as optional are competing with creators who assume silence is the default.",
      },
      {
        type: "heading",
        level: 3,
        id: "global-audience",
        text: "Global audience expansion",
      },
      {
        type: "paragraph",
        text: "A video recorded in English can earn viewers in Spanish, Portuguese, Hindi, Indonesian, and dozens of other markets once the dialogue is readable in those languages. You do not need a perfect dubbed track for every release. Accurate, timed subtitles already unlock comments, shares, and watch time from people who understand the words even when they cannot follow the original audio at full speed.",
      },
      {
        type: "heading",
        level: 3,
        id: "comprehension",
        text: "Improved comprehension and retention",
      },
      {
        type: "paragraph",
        text: "Technical tutorials, product demos, and interview clips all benefit when the ear and the eye get the same message. Viewers keep more of the detail when key terms appear on screen. That matters for courses, SaaS walkthroughs, and any video where a missed noun turns the next step into confusion. Captions also help people watching in noisy rooms, shared offices, or second languages.",
      },
      {
        type: "heading",
        level: 3,
        id: "search-discoverability",
        text: "Search engine discoverability with .srt and .vtt",
      },
      {
        type: "paragraph",
        text: "Caption files are indexable text. When you publish a `.srt` or `.vtt` file beside the video, platforms and search engines can read the spoken content as words, not as opaque pixels. That makes long-tail queries matchable: product names, how-to phrases, and niche jargon that never appear in the title. Exporting clean caption files is as important as writing a good description. Soft subtitles that travel with the video also let each platform style the text for its own player while keeping your timing intact.",
      },
      {
        type: "heading",
        level: 2,
        id: "pipelines",
        text: "How Modern AI Video Localization Pipelines Work",
      },
      {
        type: "paragraph",
        text: "A modern pipeline is a chain of models and rules, not a single magic button. Understanding the stages helps you spot where quality drops and where a human should still glance at the output.",
      },
      {
        type: "heading",
        level: 3,
        id: "asr",
        text: "1. Automatic language detection and speech recognition",
      },
      {
        type: "paragraph",
        text: "The first stage pulls audio from the file and runs automatic speech recognition. Strong systems also detect the source language automatically, which matters when you ingest clips from mixed channels or guest recordings. Timestamps are attached to each phrase so captions land near the moment the words were spoken. Cleaner audio still wins: a quiet room and a close mic produce fewer invented words than a windy outdoor shoot. If the recognizer is unsure, it may split a line oddly or guess a similar-sounding term. That is why a short review pass on proper nouns remains useful even when the rest of the transcript looks fine.",
      },
      {
        type: "heading",
        level: 3,
        id: "translation",
        text: "2. Context-aware neural translation",
      },
      {
        type: "paragraph",
        text: "Older caption tools translated one line at a time and broke jokes, product names, and pronouns. Context-aware neural translation reads surrounding lines before choosing words. It keeps terminology consistent across a video, respects formal or casual tone, and shortens lines that would overflow a phone screen if translated word for word. You can still feed a glossary for brand names and UI labels so the model does not invent a second spelling mid-video. Batching long videos into chunks keeps latency predictable while the model maintains enough context inside each chunk to sound coherent.",
      },
      {
        type: "heading",
        level: 3,
        id: "on-screen-text",
        text: "3. Handling existing on-screen text",
      },
      {
        type: "paragraph",
        text: "Speech is only half of localization. Many videos already show titles, lower thirds, and callout pills burned into the picture. Modern pipelines detect that text, offer smart masking or inpainting where a new language label should sit, and place translated overlays with the same visual weight. Pill overlays with a dark translucent background keep multilingual captions readable over bright b-roll. When the original burned-in text cannot be removed cleanly, creators often mute it with a soft bar and layer a translated caption in a safer region of the frame. The goal is one coherent reading path, not two competing languages fighting for the same pixels.",
      },
      {
        type: "heading",
        level: 2,
        id: "best-practices",
        text: "Best Practices for Readable, Professional Subtitles",
      },
      {
        type: "paragraph",
        text: "Automation gets you a draft. Presentation decides whether viewers trust it. A few durable rules keep AI captions looking intentional.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "**Keep cues short.** Aim for one or two lines per cue, roughly 32 to 42 characters per line. Long paragraphs on screen force people to read instead of watch.",
          "**Use high-contrast styling.** White or near-white text on a dark pill background survives neon nights, snowy exteriors, and busy product demos.",
          "**Respect safe margins.** Leave breathing room from the bottom and sides so platform UI, progress bars, and home indicators do not cover your words on mobile, tablet, or desktop players.",
          "**Review proper nouns.** Names of people, cities, products, and code identifiers are where speech models guess. Fix those once and export the corrected file for every language that reuses the same timestamps.",
          "**Match reading speed.** If a cue disappears before a normal reader finishes it, split the line or hold it a beat longer. Timing errors feel more amateur than a slightly imperfect translation.",
        ],
      },
      {
        type: "paragraph",
        text: "Export both a soft subtitle file and a preview with burned-in captions when a platform ignores uploaded tracks. Keep the `.srt` or `.vtt` as the source of truth so you can revise wording without re-editing the whole timeline.",
      },
      {
        type: "heading",
        level: 2,
        id: "studios",
        text: "Streamlining Multilingual Production with Modern AI Studios",
      },
      {
        type: "paragraph",
        text: "The practical win in 2026 is consolidation. Instead of bouncing between a transcription site, a translation spreadsheet, and a desktop editor, creators can run the heavy steps inside one browser workspace. Unified tools such as Cut45 AI Studio combine audio extraction, automatic language detection, chunked batch translation, and timeline syncing so a localized cut leaves the same project where the original edit lives. You upload or connect a clip, confirm the source language, choose target languages, and review cues on a shared timeline before export.",
      },
      {
        type: "paragraph",
        text: "That workflow matters when you publish weekly. Batching five videos through one studio session is faster than opening five disconnected apps and re-aligning timestamps by hand. It also reduces version confusion: the translated cues stay attached to the same project file as the picture lock, so a late picture change can be re-synced without starting localization from zero. Pair the studio pass with a five-minute human skim for brand terms, and you get speed without surrendering quality control.",
      },
      {
        type: "note",
        title: "Keep rights and labels clear",
        text: "Only localize videos you have the rights to distribute. When platforms ask whether content is AI-assisted, answer honestly about automated captions or translations. Clear labeling builds trust and keeps channels safer under evolving policy rules.",
      },
      {
        type: "heading",
        level: 2,
        id: "looking-ahead",
        text: "Looking Ahead",
      },
      {
        type: "paragraph",
        text: "Video used to be a local asset. One language, one market, one editing calendar. Automated localization turns the same file into a set of global assets: the original cut, soft captions for accessibility, and translated tracks for every region worth serving. Speech recognition will keep improving on accents and overlapping dialogue. Translation models will keep more cultural nuance. Overlay tools will hide and replace on-screen text with fewer artifacts. The creators who benefit most will not wait for perfection. They will ship a strong first language cut, run a disciplined AI subtitle pass, fix the proper nouns, and publish where their next viewers already watch with the sound off.",
      },
      {
        type: "paragraph",
        text: "If you already produce weekly video, treat localization as part of the publish checklist rather than a special project. Detect speech, translate with context, style captions for phones first, and keep `.srt` or `.vtt` files beside every master. That habit is how a single workstation becomes a multilingual channel in 2026 without hiring a full post house for every language you hope to reach.",
      },
    ],
  },
  {
    slug: "fal-ai-queue-image-to-video",
    title: "Run Image-to-Video Jobs on Fal.ai with the Queue API",
    description:
      "Submit an image-to-video job to the Fal.ai queue, poll status, and download the clip when the request completes.",
    excerpt:
      "A server-side queue workflow for Fal.ai image-to-video: submit, poll, and store the finished clip.",
    category: "AI Video",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/fal-ai-video-queue.jpg",
    tags: ["Fal.ai", "Video", "API", "Next.js"],
    content: [
      {
        type: "paragraph",
        text: "Image-to-video models do not finish inside a single web request. A good still can take tens of seconds, and a cold queue can take longer. If your route handler waits with the browser connection open, the platform will time the request out and the user will click again. The Fal.ai queue API is built for that wait. You submit a job, you store the request id, and you ask for status until the result URL exists.",
      },
      {
        type: "paragraph",
        text: "Call Fal from a server you control. The API key is a secret. The browser should send your own backend a prompt and a picture you already stored, then poll your backend. Your backend talks to queue.fal.run. Confirm the model id in the Fal dashboard before you hard-code one. Model ids change, and an id that worked in a tutorial can 404 after a version bump.",
      },
      {
        type: "heading",
        level: 2,
        id: "submit",
        text: "Submit the job",
      },
      {
        type: "paragraph",
        text: "A queue submit is a POST to https://queue.fal.run/ followed by the model id. The Authorization header uses the word Key and your FAL_KEY. The body is the model's input. For image-to-video that usually means a prompt and an image URL Fal can fetch. A localhost path will fail. Upload the still to a host Fal can reach, or use Fal's own file upload, and pass that URL.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/fal-queue.ts",
        code: "const MODEL = \"fal-ai/ltx-video\";\n\nexport async function submitClip(input: { prompt: string; imageUrl: string }) {\n  const response = await fetch(\"https://queue.fal.run/\" + MODEL, {\n    method: \"POST\",\n    headers: {\n      Authorization: \"Key \" + process.env.FAL_KEY,\n      \"Content-Type\": \"application/json\",\n    },\n    body: JSON.stringify({\n      prompt: input.prompt,\n      image_url: input.imageUrl,\n    }),\n  });\n\n  if (!response.ok) {\n    throw new Error(\"Fal submit failed\");\n  }\n\n  return response.json() as Promise<{ request_id: string }>;\n}\n",
      },
      {
        type: "paragraph",
        text: "Store request_id next to the user and the project. If the process restarts, the job is still running on Fal and the id is the only handle you have. Also store the model id you submitted. Status URLs are easier to rebuild when you know both.",
      },
      {
        type: "heading",
        level: 2,
        id: "poll",
        text: "Poll status, then fetch the result",
      },
      {
        type: "paragraph",
        text: "Status lives at https://queue.fal.run/{model}/requests/{request_id}/status. The result lives at the same path without /status. Poll every few seconds from a worker or from a route the browser calls, and stop on COMPLETED, on an error status, or after a deadline you chose. A page that polls forever will burn the user's battery and your function invocations.",
      },
      {
        type: "code",
        language: "ts",
        filename: "lib/fal-status.ts",
        code: "export async function readStatus(requestId: string) {\n  const url =\n    \"https://queue.fal.run/fal-ai/ltx-video/requests/\" +\n    requestId +\n    \"/status\";\n\n  const response = await fetch(url, {\n    headers: { Authorization: \"Key \" + process.env.FAL_KEY },\n  });\n\n  if (!response.ok) {\n    throw new Error(\"Fal status failed\");\n  }\n\n  return response.json() as Promise<{ status: string }>;\n}\n",
      },
      {
        type: "steps",
        items: [
          {
            title: "Validate the still",
            text: "Check type and size before submit. A 40 MB original will waste a queue slot. Resize to the model's preferred width.",
          },
          {
            title: "Submit once",
            text: "Disable the button and persist the request id. A retry needs a new decision, not an accidental second POST.",
          },
          {
            title: "Poll with a deadline",
            text: "Every 4 seconds is enough for a short clip. Give up after a few minutes and show the request id so a person can look it up.",
          },
          {
            title: "Copy the file you care about",
            text: "When status is COMPLETED, download the video URL into your own bucket. Provider URLs expire.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "prompts",
        text: "Prompts that survive a short clip",
      },
      {
        type: "paragraph",
        text: "One camera move, one subject, and the same lighting as the still. \"Slow dolly in, the bottle stays centered, soft studio light\" beats a paragraph of plot. Image-to-video is a motion pass on a picture you already approved. If the still is wrong, the clip will be wrong in motion. Fix the still first.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Pros: the queue survives browser disconnects, and you can run several shots without blocking a page render.",
          "Cons: you must persist ids, handle expired result URLs, and pay for retries that were actually double submits.",
          "Pros: the same status loop works for more than one Fal model if you store the model id.",
          "Cons: input field names differ by model. image_url on one model is image on another. Read the schema.",
        ],
      },
      {
        type: "paragraph",
        text: "Log the Fal request id and your project id. Do not log the API key or the full Authorization header. When a job fails, the useful question is whether the image URL was reachable from Fal's network. Open that URL in a private window. If you cannot, Fal cannot either.",
      },
      {
        type: "heading",
        level: 2,
        id: "webhook",
        text: "Poll for a product, webhooks when you have a worker",
      },
      {
        type: "paragraph",
        text: "Polling from the page that started the job is fine while you are the only user. It is a poor fit once ten people submit shots and close their laptops. A webhook from Fal, if the model and your plan support one, lets a worker mark the row complete and copy the file without a browser. Verify the signature the provider documents before you trust the body. A public URL that marks any request id complete will be found. If you stay with polling, do it from a scheduled job that reads unfinished rows, not from a room full of open tabs. Either way, the request id in your database is the source of truth. The tab is just a view of that row. When the copy into your bucket succeeds, store your URL and stop pointing the editor at the provider URL.",
      },
      {
        type: "note",
        title: "Placeholder model id",
        text: "fal-ai/ltx-video is an example id. Confirm the current id and the input schema in your Fal account before you ship. FAL_KEY stays on the server.",
      },
    ],
  },
  {
    slug: "ltx-video-product-demo-shots",
    title: "Plan an LTX Video Product Demo from a Storyboard",
    description:
      "Break a product demo into short LTX Video shots, lock a reference still, and edit the clips under one voiceover.",
    excerpt:
      "A shot list for LTX Video product demos: one still, short clips, and an edit that carries the runtime.",
    category: "AI Video",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/ltx-video-product-demo.jpg",
    tags: ["LTX Video", "Storyboard", "Product", "Editing"],
    content: [
      {
        type: "paragraph",
        text: "LTX Video is a short-clip model. It is good at one motion on a picture you already like, and it is a poor place to invent a two-minute commercial in a single prompt. A product demo that feels finished is an edit. You storyboard six to ten shots, generate a still for each, animate the shots that need motion, and let the voiceover cover the seconds between them. The model never has to remember the whole script.",
      },
      {
        type: "paragraph",
        text: "This workflow is for a physical product on a table: a bottle, a device, a book. Faces are harder, and a spinning logo with tiny type will smear. If the product name must be readable, composite the real logo in an editor after the generation. Asking the model to render the wordmark is how you get a label that almost says the brand.",
      },
      {
        type: "heading",
        level: 2,
        id: "board",
        text: "Storyboard before you generate",
      },
      {
        type: "paragraph",
        text: "Write the demo as shots a camera could actually make. Each shot gets a duration, a single move, and the line of voiceover it sits under. If you cannot describe the move in one sentence, split the shot. LTX will invent extra motion when the prompt is a list of events.",
      },
      {
        type: "table",
        headers: ["Shot", "Seconds", "Move", "Voiceover job"],
        rows: [
          ["Wide table", "4", "Slow push in", "Name the product"],
          ["Hero still", "5", "Hold, tiny drift", "Say the one benefit"],
          ["Hand enters", "4", "Hand places the object", "Show the action"],
          ["Detail", "4", "Lateral slide", "Point at the part that matters"],
          ["Wide again", "4", "Pull back", "Say the next step"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "still",
        text: "Lock one lighting setup",
      },
      {
        type: "paragraph",
        text: "Generate the hero still first and reuse its lighting words in every later prompt: soft window light from the left, gray table, 50mm, shallow depth of field. Change the camera, not the room. A demo falls apart when shot three is noon daylight and shot four is a neon studio. The product should be the same object. Put it in the still. Do not ask the video model to redesign it.",
      },
      {
        type: "code",
        language: "text",
        filename: "shot-prompt.txt",
        code: "4 second product shot, 24 fps, 16:9. Use the reference still of a matte black device on a gray table, soft window light from the left. One move only: a slow push in. The device stays sharp, the background falls off, no new objects, no text, no logos.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "generate",
        text: "Generate, then throw most of it away",
      },
      {
        type: "paragraph",
        text: "Render two or three takes of each shot. Keep the take where the product shape holds for the whole clip. Warp on the last frames is normal. Cut before it. A 2 second usable piece is better than a 6 second clip you have to apologize for. Do not upscale a broken shape and hope the brand will not notice. The silhouette is the product.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Export stills at 16:9 so the video model is not inventing the crop.",
          "Name files shot-03-take-2.mp4. You will re-open the edit next week.",
          "Drop takes on a timeline and mute them. The voiceover decides the cut.",
          "Add the real logo and captions in the editor, not in the model.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "edit",
        text: "Edit for the sentence",
      },
      {
        type: "paragraph",
        text: "Record the voiceover before you fall in love with a clip. A 45 second demo is about 110 to 130 words at a calm pace. If the script is 300 words, you do not have a 45 second demo. Lay the voice down, then place shots under the nouns. When the narrator says \"the dial,\" the detail shot should already be on screen. When the narrator is between nouns, hold the hero still.",
      },
      {
        type: "paragraph",
        text: "Music under a product demo should be quiet enough that the click of the object, if you recorded one, still reads. Generated clips often have no useful sound. Plan on silence plus voice plus a restrained bed. Label the description as generated footage of a product, and do not present a synthetic hand as a customer's hand.",
      },
      {
        type: "heading",
        level: 2,
        id: "limits-ltx",
        text: "Limits to plan around",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Pros: a locked still keeps the product recognizable across shots.",
          "Cons: small type, screens, and transparent glass still melt.",
          "Pros: short takes are cheap to retry compared with a full commercial.",
          "Cons: a single 30 second generation will not follow a five-beat script.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "screens",
        text: "Screens and labels are a composite",
      },
      {
        type: "paragraph",
        text: "If the product is a phone or a device with a UI, do not ask LTX to invent the interface. Record or design the real screen, and track it onto the generated device in the editor, or shoot the screen as a separate still and cut to it. Generated UI almost spells a real word and then does not, and viewers notice text before they notice lighting. The same rule covers serial numbers and regulatory marks. Leave a clean blank on the model and add the real mark in post if the law or the brand requires it. A demo that must be accurate is a demo that uses the real pixels for anything a customer would read. The model is there for the camera move and the material, not for the typography.",
      },
      {
        type: "note",
        title: "Edit, not one file",
        text: "This page is the shot plan. The finished demo is the timeline you export after the usable takes are cut under the voiceover.",
      },
    ],
  },
  {
    slug: "google-flow-scene-continuity",
    title: "Keep a Character Consistent Across Google Flow Scenes",
    description:
      "Use a reference still, short scenes, and matching prompts so a Google Flow sequence looks like one film.",
    excerpt:
      "A continuity workflow for Google Flow: one reference look, short scenes, and prompts that repeat the details that matter.",
    category: "AI Video",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/google-flow-scene-board.jpg",
    tags: ["Google Flow", "Video", "Continuity", "Story"],
    content: [
      {
        type: "paragraph",
        text: "Google Flow is a scene editor on top of video generation. It will happily give you a beautiful second shot of a different person in a different coat. Continuity is your job. You pick the look once, you feed that still back in as the reference, and you write prompts that repeat the details a viewer uses to recognize someone: coat color, hair, time of day, and the room. You do not ask the model to invent a new lead in every scene.",
      },
      {
        type: "paragraph",
        text: "Treat Flow as a generator of shots, not of a finished 15 minute film. Build the story in scenes of a few seconds, extend only when the last frames are still the same person, and cut in an editor when the face drifts. This guide is for adult characters in ordinary clothes. Do not upload a real person's photo to star as themselves unless you have the right to do that, and do not aim the tool at a minor.",
      },
      {
        type: "heading",
        level: 2,
        id: "bible",
        text: "Write a one-page look bible",
      },
      {
        type: "paragraph",
        text: "Before the first generation, write five lines you will paste into every prompt. Who is in the frame, what they wear, where they are, what the light is, and what the camera is not allowed to do. Pin those lines. A look bible that lives in your head will change by scene three because you got bored of the coat.",
      },
      {
        type: "code",
        language: "text",
        filename: "look-bible.txt",
        code: "One adult in a camel wool coat, dark hair tied back, late twenties. Rainy city sidewalk at blue hour, warm shop light on the face, cool street behind. Camera stays at eye level. No extra people, no text, no logos. Match the reference still.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "reference",
        text: "Generate the reference, then stop redesigning",
      },
      {
        type: "paragraph",
        text: "Spend your retries on the still. When the coat, the face, and the street feel like the film, save that frame and mark it as the only reference. Later scenes start from that image or from the last good frame of the previous clip. A fresh text-only prompt for scene two is how you recast the movie by accident.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Scene 1 is the reference. She steps into the shop light and stops.",
          "Scene 2 starts on the last good frame. She turns her head, nothing else moves.",
          "Scene 3 is the same coat from across the street. If the face softens, cut away to the street.",
          "Scene 4 returns to the reference framing so the ending matches the opening.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "extend",
        text: "Extend only while the identity holds",
      },
      {
        type: "paragraph",
        text: "Flow can extend a clip. Use that when the motion is continuous and the face still matches. Stop the moment the jaw, the coat, or the street layout changes. Those frames are not \"almost.\" They are a different shot, and cutting them in teaches the viewer not to trust the person they are watching. It is faster to generate a new four-second shot from the reference than to repair a drifted extend in the middle.",
      },
      {
        type: "table",
        headers: ["Keep", "Cut away", "Why"],
        rows: [
          ["Same coat and hair", "A new jacket", "The coat is the costume"],
          ["One camera move", "A second move mid-clip", "Two moves read as a jump cut inside the shot"],
          ["Eye-level", "A sudden aerial", "The film's grammar changes"],
          ["Empty sidewalk", "A crowd that appears", "New faces steal the scene"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "prompt-delta",
        text: "Change one thing per scene",
      },
      {
        type: "paragraph",
        text: "The prompt delta is the only new sentence. \"She looks down at a paper cup\" is a delta. Rewriting the weather, the coat, and the lens in the same prompt is a new film. Paste the bible, then add the delta, then repeat \"match the reference still.\" If a scene needs a new location, generate a new reference for that location and accept that you are starting a new look. Do not pretend one still can anchor a kitchen and a rooftop.",
      },
      {
        type: "paragraph",
        text: "Edit in order of the script, not in order of the generations you liked. A gorgeous unused clip is how runtimes explode. Write the voiceover, drop the clips under the lines they illustrate, and export. In the description, say the scenes are generated. Viewers can enjoy a generated film. They should not be told a generated adult is a real documentary subject.",
      },
      {
        type: "heading",
        level: 2,
        id: "flow-limits",
        text: "What this workflow is for",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Pros: a reference still plus a look bible keeps a short sequence recognizable.",
          "Cons: long extends still drift, especially around hands and profile views.",
          "Pros: cutting back to the master shot hides a weak scene.",
          "Cons: Flow will not hold a paragraph of dialogue in sync. Put speech in the voiceover or record it.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "sound",
        text: "Plan sound outside the scene",
      },
      {
        type: "paragraph",
        text: "Flow scenes are pictures. Footsteps, rain, and a line of dialogue will not arrive in sync just because the prompt mentioned them. Record or generate the voiceover as its own track, and cut the picture to it. Ambient rain can be a loop you control. If two scenes should feel like one walk, use the same ambient bed under both so a change in the generated noise does not announce the cut. When a scene has no usable motion, hold the reference still for the length of the sentence instead of extending a clip that has already changed her face. The audience follows the voice. The picture only has to not contradict it.",
      },
      {
        type: "note",
        title: "Product workflow",
        text: "This is a scene plan for Google Flow, not a private API. Generate adults only, keep the reference still, and cut when the person changes.",
      },
    ],
  },
  {
    slug: "elevenlabs-voiceover-nextjs",
    title: "Generate a Tutorial Voiceover with the ElevenLabs API",
    description:
      "Call the ElevenLabs text-to-speech API from a Next.js route, save the audio, and keep the script editable.",
    excerpt:
      "A server route that turns a tutorial script into an ElevenLabs voiceover and stores the mp3.",
    category: "AI Video",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/elevenlabs-voiceover-desk.jpg",
    tags: ["ElevenLabs", "Voice", "Next.js", "API"],
    content: [
      {
        type: "paragraph",
        text: "A tutorial video fails when the voice and the cut disagree. Generate the voiceover first, then edit pictures to the words. ElevenLabs will turn a script into speech from a route on your server. The API key stays in an environment variable. The browser sends the script id, not the key, and your server returns a file you stored.",
      },
      {
        type: "paragraph",
        text: "Write the script like a person talking, not like a blog introduction. Short sentences. One idea per line. Say the click before you say the reason. A 60 second tutorial is about 150 words. If you paste a 900 word article into the API you will get a nine minute narration and a video nobody finishes. Cut the script on paper first.",
      },
      {
        type: "heading",
        level: 2,
        id: "script",
        text: "A script you can re-read",
      },
      {
        type: "paragraph",
        text: "Keep the script in the repo next to the lesson, in a text file or a field in your CMS. You will regenerate line four without regenerating the whole course. Mark pauses with punctuation rather than with a forest of SSML until you need it. Proper names and version numbers should be written the way you want them said. \"Next.js\" and \"v16\" are easy to misread. Spell the awkward ones in the script.",
      },
      {
        type: "code",
        language: "text",
        filename: "lesson-01.txt",
        code: "Open the project folder. Start the dev server with npm run dev. When the page loads, click Guides. We are looking at the article layout, not the homepage. Pause on the title. That title is the headline search engines will show.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "request",
        text: "Request the audio on the server",
      },
      {
        type: "paragraph",
        text: "POST to https://api.elevenlabs.io/v1/text-to-speech/{voice_id}. Send the xi-api-key header and a JSON body with the text and a model id. The response is audio, usually mpeg. Pick the voice id from your ElevenLabs account. A hardcoded id from a blog will not exist in your workspace. The model id eleven_multilingual_v2 is a common choice for English and several other languages. Check the current model list if a request says the model is unknown.",
      },
      {
        type: "code",
        language: "ts",
        filename: "app/api/voiceover/route.ts",
        code: "export async function POST(request: Request) {\n  const { text } = await request.json();\n  if (typeof text !== \"string\" || text.length < 20 || text.length > 4000) {\n    return Response.json({ error: \"Script length is out of range.\" }, { status: 400 });\n  }\n\n  const voiceId = process.env.ELEVENLABS_VOICE_ID;\n  const upstream = await fetch(\n    \"https://api.elevenlabs.io/v1/text-to-speech/\" + voiceId,\n    {\n      method: \"POST\",\n      headers: {\n        \"xi-api-key\": process.env.ELEVENLABS_API_KEY ?? \"\",\n        \"Content-Type\": \"application/json\",\n        Accept: \"audio/mpeg\",\n      },\n      body: JSON.stringify({\n        text,\n        model_id: \"eleven_multilingual_v2\",\n      }),\n    },\n  );\n\n  if (!upstream.ok) {\n    return Response.json({ error: \"Voice request failed.\" }, { status: 502 });\n  }\n\n  const audio = await upstream.arrayBuffer();\n  return new Response(audio, {\n    headers: { \"Content-Type\": \"audio/mpeg\" },\n  });\n}\n",
      },
      {
        type: "paragraph",
        text: "That route is the shape, not a public endpoint to deploy unchanged. Add authentication before it can spend your quota. Cap the text length. Do not log the script if it contains unpublished customer data, and never log the API key. Save the mp3 beside the lesson so the next page view does not call the API again.",
      },
      {
        type: "heading",
        level: 2,
        id: "edit-voice",
        text: "Edit the take like a recording",
      },
      {
        type: "steps",
        items: [
          {
            title: "Listen once without pictures",
            text: "If a sentence is confusing as audio, it will not become clear with B-roll. Rewrite and regenerate that sentence.",
          },
          {
            title: "Split on paragraphs",
            text: "Generate the lesson in chunks of one paragraph. A mistake at the end should not force a new take of the opening.",
          },
          {
            title: "Match loudness",
            text: "Normalize chunks so paragraph two is not quieter than paragraph one. The listener hears the seam even when you do not.",
          },
          {
            title: "Then place pictures",
            text: "Drop the audio on the timeline first. Cut stills and clips to the nouns. Do not stretch a bad clip to fill a long sentence.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "rights",
        text: "Voice, consent, and labels",
      },
      {
        type: "paragraph",
        text: "Use a stock voice from your account, or a voice you have the rights to clone. Cloning a coworker because their demo sounded friendly is not a shortcut. Tell the viewer the narration is synthetic if a reasonable person would assume it is a specific human. For a faceless tutorial, a single line in the description is enough. For a channel that mixes real hosts and generated hosts, say which is which.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Pros: you can revise a sentence without booking a booth.",
          "Cons: a regenerated paragraph can change pacing and force an edit.",
          "Pros: one voice stays consistent across a course.",
          "Cons: a key in client code will be copied, and the bill will follow.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "settings",
        text: "Stability and speed are a choice",
      },
      {
        type: "paragraph",
        text: "Voice settings change the take as much as the script does. A high stability setting sounds even and is easier to edit into a course. A lower setting sounds more performed and is harder to match when you regenerate one sentence. Pick a setting, write it next to the voice id, and keep it for the whole lesson. Speaking rate should stay close to a calm human. If you speed the file up in the editor to fit a shot, you will hear it. Shorten the sentence instead. Store the settings with the mp3 so a revision six weeks later does not arrive in a different voice. Quota is part of the design too: generating the full course on every page view will surprise you on the invoice. Generate once, commit or upload the audio, and treat the API as a studio, not as a CDN.",
      },
      {
        type: "note",
        title: "Server only",
        text: "ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are names for your environment. This blog does not call ElevenLabs. Confirm the model id in the current ElevenLabs docs.",
      },
    ],
  },
];
