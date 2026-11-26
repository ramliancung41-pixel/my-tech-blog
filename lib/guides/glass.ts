import type { Post } from "../posts";

export const glassGuides: Post[] = [
  {
    slug: "glass-3d-login-nextjs",
    title: "Build a Glass 3D Login Card in Next.js",
    description:
      "A frosted login card with stacked depth layers, pointer tilt, and a readable form. The live demo never sends the password.",
    excerpt:
      "How to build the glass login on this site: blur, stacked layers, pointer tilt, and a form that stays in the browser.",
    category: "CSS",
    date: "2026-10-15",
    readingMinutes: 11,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/glass-login-3d.jpg",
    tags: ["CSS", "Next.js", "UI", "React"],
    content: [
      {
        type: "paragraph",
        text: "A glass login feels expensive when three things happen together. The card is translucent enough to show color behind it. Two quieter panels sit behind it in real 3D space. The whole stack leans toward the pointer by a few degrees, with a highlight that follows. [Open the live glass login](/tools/glass-login) and move across the card before you copy the code. The password you type there is checked for length and then cleared. It is not sent anywhere.",
      },
      {
        type: "paragraph",
        text: "Glass without a plan becomes gray text on a gray blur. This screen keeps the fields on a dark fill inside the glass, uses white labels, and puts the color in the orbs behind the card. The blur is the material. The contrast is the product. If a sentence is hard to read, the blur is too strong or the text is sitting on the busy part of the background.",
      },
      {
        type: "heading",
        level: 2,
        id: "stage",
        text: "Build the stage before the form",
      },
      {
        type: "paragraph",
        text: "The stage is a dark panel, three soft orbs, and a perspective parent. The orbs are large blurred circles. They drift slowly so the glass has something to refract. perspective on the parent is what makes the child rotations look like a physical card instead of a flat skew. 1200px is a calm camera. A smaller number looks like a fisheye.",
      },
      {
        type: "code",
        language: "css",
        filename: "app/globals.css",
        code: "@keyframes glass-drift {\n  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }\n  50% { transform: translate3d(16px, -22px, 0) scale(1.08); }\n}\n\n.glass-orb {\n  position: absolute;\n  border-radius: 9999px;\n  filter: blur(36px);\n  pointer-events: none;\n  animation: glass-drift 10s ease-in-out infinite;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .glass-orb { animation: none; }\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "layers",
        text: "Stack two plates behind the glass",
      },
      {
        type: "paragraph",
        text: "Depth comes from translateZ, not from a drop shadow alone. The parent needs transform-style: preserve-3d. The back plates are the same size as the card, pushed away from the camera and rotated a few degrees. They do not receive clicks. The front plate is the form: white at low opacity, a bright border, a heavy blur, and a positive translateZ so it sits in front of the plates.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "components/GlassLogin.tsx",
        code: "<div className=\"relative w-full [transform-style:preserve-3d]\" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}>\n  <div className=\"absolute inset-0 rounded-[1.8rem] border border-white/10 bg-white/5 [transform:translate3d(-18px,16px,-48px)_rotateZ(-7deg)]\" />\n  <div className=\"absolute inset-0 rounded-[1.8rem] border border-cyan-100/20 bg-cyan-200/10 [transform:translate3d(22px,-18px,-28px)_rotateZ(5deg)]\" />\n  <form className=\"relative rounded-[1.8rem] border border-white/30 bg-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-2xl [transform:translateZ(24px)]\">\n    {/* fields */}\n  </form>\n</div>\n",
      },
      {
        type: "heading",
        level: 2,
        id: "tilt",
        text: "Tilt from the pointer, then let it rest",
      },
      {
        type: "paragraph",
        text: "Measure the pointer inside the stage, not the window. A value of 0 in the center and about 8 degrees at the edge is enough. Larger angles make the fields hard to click. On pointer leave, return to zero. If the visitor prefers reduced motion, skip the update and leave the card still. The glare is a radial gradient positioned at the same pointer fraction, painted on a layer that ignores clicks.",
      },
      {
        type: "code",
        language: "ts",
        filename: "tilt.ts",
        code: "function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {\n  if (window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches) return;\n  const rect = event.currentTarget.getBoundingClientRect();\n  const px = (event.clientX - rect.left) / rect.width;\n  const py = (event.clientY - rect.top) / rect.height;\n  setTilt({ x: (0.5 - py) * 12, y: (px - 0.5) * 16 });\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "form",
        text: "Keep the form honest",
      },
      {
        type: "paragraph",
        text: "Labels are visible. The email field is type email. The password field can be revealed with a button that sets aria-pressed. Submit is a real submit button. Validation explains the problem in an alert and does not invent an account. On success, clear the password from state immediately and show the email the visitor typed. A demo that keeps the password on screen after submit is teaching the wrong habit.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Put a dark translucent fill on each input so the orb colors do not wash out the characters.",
          "Use a light gradient on the button and dark text on it. White text on a pale glass button fails in daylight.",
          "Mark the back plates and the glare aria-hidden so a screen reader stays on the form.",
          "Offer a still card when prefers-reduced-motion is set. The login still has to work without the tilt.",
        ],
      },
      {
        type: "paragraph",
        text: "The same shell can hold a create-account form. [Share one layout between login and signup](/blog/shared-login-and-signup-layout), then send the reader who liked the motion to [the tilt note](/blog/react-pointer-tilt-card) and the reader who squints at the type to [the contrast note](/blog/glassmorphism-text-contrast).",
      },
      {
        type: "note",
        title: "This is a visual demo",
        text: "A production sign-in talks to your auth provider, stores a session on the server, and never logs the password. The card on this site stops at the browser so you can study the glass. Wire the same layout to your real submit handler when the account system exists.",
      },
    ],
  },
  {
    slug: "pages-that-earn-the-next-click",
    title: "Give Every Page One Obvious Next Click",
    description:
      "A hero, a related guide, and a tool link keep a reader moving through the site instead of leaving after a single article.",
    excerpt:
      "How a technical site earns another pageview: one next step on the hero, in the article, and after the last paragraph.",
    category: "Publishing",
    date: "2026-10-15",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/hero-visit.jpg",
    tags: ["SEO", "Publishing", "UX", "Blog"],
    content: [
      {
        type: "paragraph",
        text: "A visit becomes two visits when the page answers the question and then points at the next useful thing. A million-dollar site is not a pile of tabs. It is a path. The reader who came for a login card should be able to open the live demo, then the tilt math, then the contrast rules, without hunting the homepage. Each of those clicks is a page you already wrote, shown at the moment it helps.",
      },
      {
        type: "heading",
        level: 2,
        id: "one-job",
        text: "One job above the fold",
      },
      {
        type: "paragraph",
        text: "The first screen names the site and offers one action. On a publication that action can be the newest guide or a tool people can try in ten seconds. A try-it tool earns the click because the reader gets a result before they commit to a long article. [The glass login](/tools/glass-login) is that kind of action. The guide sits beside it for the person who wants the code.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Write the button in the reader's language: Open the glass login, not Learn more.",
          "Put the matching guide one click away from the tool, and the tool one click away from the guide.",
          "Keep a second, quieter link for the person who already knows they want the writing.",
          "Repeat the same destination in the footer so a reader who scrolled the whole home page still has it.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "inside",
        text: "Link from the paragraph that created the question",
      },
      {
        type: "paragraph",
        text: "A related-posts row at the bottom helps. A sentence in the middle helps more, because the reader is already thinking about that detail. When the glass article mentions tilt, the link belongs in that sentence, with anchor text that says what the next page is. \"Click here\" throws away the reason they would go.",
      },
      {
        type: "code",
        language: "md",
        filename: "article.md",
        code: "The card leans a few degrees toward the pointer.\nThe math is in [the tilt note](/blog/react-pointer-tilt-card).\n",
      },
      {
        type: "heading",
        level: 2,
        id: "cluster",
        text: "Publish a cluster, not a lone hit",
      },
      {
        type: "paragraph",
        text: "Search sends a stranger to one URL. The site's job is to make the second URL obvious. A cluster around one object works: the object you can try, the build, the motion, the readability, and the sibling screen. Five pages about unrelated topics do not hand the reader a next step. Five pages about one login card do.",
      },
      {
        type: "table",
        headers: ["Page", "Why someone stays"],
        rows: [
          ["Live login", "They can tilt it immediately."],
          ["Build guide", "They want the component in their repo."],
          ["Tilt note", "The motion looked specific and they want the numbers."],
          ["Contrast note", "Their own glass text is hard to read."],
          ["Signup pair", "They need the second screen to match."],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "measure",
        text: "Watch the second page, not only the first",
      },
      {
        type: "paragraph",
        text: "In your analytics, look at the landing page and the next page together. A guide that ranks and then exits is missing its pair. Add the pair, link it in the first third of the article, and check again after search recrawls. Titles should say the object and the outcome, the way a person would type it: glass login, 3D card tilt, readable glass text. A clever title that hides the topic does not collect the visit.",
      },
      {
        type: "note",
        title: "The next click has to be real",
        text: "Send people to a page that answers the promise in the link. A button that opens a thin page teaches them to leave. Finish the destination before you promote it on the home page.",
      },
    ],
  },
  {
    slug: "shared-login-and-signup-layout",
    title: "Use One Glass Shell for Login and Signup",
    description:
      "Keep the stage, the tilt, and the card, and swap only the fields, so a signup screen matches the login a visitor already trusts.",
    excerpt:
      "One glass stage, two forms. How to share the shell between sign-in and create-account without cloning the CSS.",
    category: "React",
    date: "2026-10-15",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/signup-pair.jpg",
    tags: ["React", "UI", "CSS", "Forms"],
    content: [
      {
        type: "paragraph",
        text: "Login and signup are the same room with different furniture. If you rebuild the glass, the orbs, and the tilt for the second screen, the two pages drift apart the first week someone edits only one file. Put the stage in one component. Pass the title, the fields, and the submit label as children. [The glass login](/tools/glass-login) is the first room. The second room should be unmistakable as its pair.",
      },
      {
        type: "heading",
        level: 2,
        id: "shell",
        text: "The shell owns the scene",
      },
      {
        type: "paragraph",
        text: "GlassShell renders the dark stage, the orbs, the perspective, the back plates, and the glare. It does not know whether the form asks for a password once or twice. Children sit inside the front plate. That split means a spacing fix happens once.",
      },
      {
        type: "code",
        language: "tsx",
        filename: "components/GlassShell.tsx",
        code: "export function GlassShell({ children }: { children: React.ReactNode }) {\n  return (\n    <section className=\"relative isolate overflow-hidden rounded-[2rem] bg-[#07080f] px-4 py-16\">\n      <div className=\"glass-orb -left-16 top-10 h-56 w-56 bg-violet-500/80\" />\n      <div className=\"mx-auto max-w-md [perspective:1200px]\">{children}</div>\n    </section>\n  );\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "fields",
        text: "Change the fields, keep the order",
      },
      {
        type: "paragraph",
        text: "Both screens start with the product name, a short title, and one sentence. Login asks for email and password. Signup asks for name, email, password, and a repeat of the password. The primary button stays in the same place, full width, same gradient. A text link under the button is the only navigation between them: \"Create an account\" on login, \"Already have an account\" on signup.",
      },
      {
        type: "table",
        headers: ["Piece", "Login", "Signup"],
        rows: [
          ["Title", "Sign in", "Create an account"],
          ["Fields", "Email, password", "Name, email, password, confirm"],
          ["Button", "Continue", "Create account"],
          ["Quiet link", "Create an account", "Already have an account"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "confirm",
        text: "Confirm the password in the browser first",
      },
      {
        type: "code",
        language: "ts",
        filename: "signup.ts",
        code: "if (password !== confirm) {\n  setError(\"Those passwords do not match.\");\n  return;\n}\nif (password.length < 8) {\n  setError(\"Use at least 8 characters.\");\n  return;\n}\n",
      },
      {
        type: "paragraph",
        text: "Show that error on the form, next to the fields, before any request. Clear both password fields when you leave the screen or finish a demo. The email can stay so the visitor can correct a typo without retyping everything else.",
      },
      {
        type: "heading",
        level: 2,
        id: "route",
        text: "Two routes, one design",
      },
      {
        type: "paragraph",
        text: "Use /login and /signup, or two modes on one route if the product is small. Give each mode its own document title and description so search can tell them apart. Share the shell. Do not share one heading for both jobs. A page titled \"Auth\" is a page nobody searches for.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Same card width, same type scale, same button.",
          "Signup may be taller. Let the stage grow. Do not shrink the type to force it into the login height.",
          "Focus the first field on arrival so the keyboard user starts in the form.",
          "Keep the demo copy if the screen is still a sample. Remove it when a real account is created.",
        ],
      },
      {
        type: "note",
        title: "Match the trust, not only the pixels",
        text: "If login promises that the password stays in the browser, signup has to say the same thing until a server exists. A prettier second screen that quietly posts the password is a different product.",
      },
    ],
  },
  {
    slug: "react-pointer-tilt-card",
    title: "Tilt a Card with the Pointer and No Library",
    description:
      "Map the pointer position to rotateX and rotateY, cap the angle, and reset when the pointer leaves.",
    excerpt:
      "A few lines of pointer math for a 3D card tilt, with a rest state and a reduced-motion exit.",
    category: "React",
    date: "2026-10-15",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/card-tilt-3d.jpg",
    tags: ["React", "CSS", "UI", "Motion"],
    content: [
      {
        type: "paragraph",
        text: "A tilt library is a large dependency for two angles. The pointer already tells you where it is inside an element. Turn that position into rotateX and rotateY, put perspective on the parent, and transition the transform so the card eases back when the pointer leaves. The login on [the glass demo](/tools/glass-login) uses this and nothing else for motion.",
      },
      {
        type: "heading",
        level: 2,
        id: "map",
        text: "Map the pointer into a small range",
      },
      {
        type: "paragraph",
        text: "Divide the pointer offset by the element size so you get 0 at the left or top and 1 at the right or bottom. Subtract 0.5 so the center is zero. Multiply by a maximum angle. Vertical motion drives rotateX, and it is inverted: a pointer above the center should tip the top of the card away, which is a positive rotateX in the usual screen orientation. Horizontal motion drives rotateY.",
      },
      {
        type: "code",
        language: "ts",
        filename: "tilt.ts",
        code: "const px = (event.clientX - rect.left) / rect.width;\nconst py = (event.clientY - rect.top) / rect.height;\nconst maxX = 12;\nconst maxY = 16;\nconst rotateX = (0.5 - py) * maxX;\nconst rotateY = (px - 0.5) * maxY;\n",
      },
      {
        type: "heading",
        level: 2,
        id: "css",
        text: "Perspective lives on the parent",
      },
      {
        type: "paragraph",
        text: "rotateX on an element with no perspective ancestor looks like a squash. Set perspective on the wrapper you measure, around 1000 to 1400 pixels. Preserve 3D on the tilted element if it has children at different Z depths. Transition transform at about 200ms so a fast pointer does not stutter, and so the return to rest is visible.",
      },
      {
        type: "code",
        language: "css",
        filename: "tilt.css",
        code: ".stage {\n  perspective: 1200px;\n}\n\n.card {\n  transform-style: preserve-3d;\n  transition: transform 200ms ease-out;\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "rest",
        text: "Return to rest",
      },
      {
        type: "paragraph",
        text: "onPointerLeave sets both angles to zero. Also listen for pointer cancel, which fires when the browser takes the gesture back. Leaving the angles at the last position makes the card look stuck, and a stuck card looks broken on a phone where the finger has left.",
      },
      {
        type: "heading",
        level: 2,
        id: "motion",
        text: "Honor reduced motion",
      },
      {
        type: "paragraph",
        text: "Read prefers-reduced-motion before you set state. When it matches, return immediately. The card stays at rest, the form still works, and you avoid a transition on every move for someone who asked for less motion. Do this check in the handler so a system setting change applies without a reload.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Measure the stage, not the card, if the card is what moves. Measuring the moving box makes the angle chase itself.",
          "Cap the angle. Past 15 degrees, labels distort and hit targets slide under the cursor.",
          "Keep tilt off until hover or a pointer move. A card that idles in a spin is a decoration, not a control.",
          "Touch screens can skip tilt. A finger is there to tap the button, not to orbit the form.",
        ],
      },
      {
        type: "paragraph",
        text: "If the tilted object is a form, test the submit button at the corner of the card. The hit target has to stay under the pointer. When it does not, the angle is too large or the perspective is too short. The numbers in the glass login, 12 and 16, were chosen because the Continue button remains easy to press at the edge.",
      },
      {
        type: "note",
        title: "Tilt is optional polish",
        text: "The form has to be complete with the card flat. Motion confirms the material. It is not the way a person learns where to type.",
      },
    ],
  },
  {
    slug: "glassmorphism-text-contrast",
    title: "Keep Text Readable on a Glassmorphism Panel",
    description:
      "Use blur for the material, a dark fill for the type, and a fallback when backdrop-filter is missing.",
    excerpt:
      "A glass panel can look soft and still pass a glance test. Put the contrast on a fill, not on the blur.",
    category: "CSS",
    date: "2026-10-15",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/glass-contrast.jpg",
    tags: ["CSS", "Accessibility", "UI", "Glass"],
    content: [
      {
        type: "paragraph",
        text: "Glassmorphism fails in the place people actually look: the words. A translucent white card over a bright orb turns body text into a tint. The fix is to decide what is glass and what is ink. The panel blurs. The text sits on a darker, more opaque shape inside it. [The login demo](/tools/glass-login) does this on the inputs. The labels stay on the glass only because they are white and large.",
      },
      {
        type: "heading",
        level: 2,
        id: "split",
        text: "Split material and ink",
      },
      {
        type: "paragraph",
        text: "backdrop-filter: blur() samples whatever is behind the element. That sample changes as orbs move, as the page scrolls, and as a photo loads. You cannot promise a contrast ratio against a moving sample. You can promise it against a fill you control. Use the blur at 10 to 20 percent white for the sheet. Use a separate background behind the glyphs.",
      },
      {
        type: "code",
        language: "css",
        filename: "glass.css",
        code: ".sheet {\n  background: rgba(255, 255, 255, 0.1);\n  border: 1px solid rgba(255, 255, 255, 0.3);\n  backdrop-filter: blur(24px);\n}\n\n.field {\n  background: rgba(0, 0, 0, 0.35);\n  color: #ffffff;\n  border: 1px solid rgba(255, 255, 255, 0.2);\n}\n\n.label {\n  color: #ffffff;\n  font-weight: 560;\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "button",
        text: "Put the action on a solid button",
      },
      {
        type: "paragraph",
        text: "The primary button should not be glass. A solid light button with dark text stays readable on every orb color and looks like the thing to press. A ghost button can sit beside it for the secondary action. If both actions are glass, the visitor has to guess.",
      },
      {
        type: "heading",
        level: 2,
        id: "fallback",
        text: "Paint a solid sheet when blur is unavailable",
      },
      {
        type: "paragraph",
        text: "Some browsers and some power-saving modes skip backdrop-filter. Without a fallback the panel becomes a thin white wash and the page behind shows through the letters. Use @supports to keep the translucent look where blur works, and a nearly solid background where it does not.",
      },
      {
        type: "code",
        language: "css",
        filename: "fallback.css",
        code: ".sheet {\n  background: rgba(12, 14, 22, 0.92);\n}\n\n@supports (backdrop-filter: blur(12px)) {\n  .sheet {\n    background: rgba(255, 255, 255, 0.1);\n    backdrop-filter: blur(24px);\n  }\n}\n",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Check the card over the brightest orb and over the darkest corner. Both have to hold the label.",
          "Keep body copy off the glass. A sentence or two is the limit. Long text belongs on a solid surface.",
          "Give inputs a 2px focus ring in a light cyan or white. A border-only focus disappears on the highlight.",
          "Do not encode state by color alone. The error text can be amber and it still needs a full sentence.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "glance",
        text: "Use a glance, then a tool",
      },
      {
        type: "paragraph",
        text: "Step back from the monitor until the letters are small. If you cannot tell the title from the hint, the type is too close in size or color. Then zoom the page to 200 percent. The card should grow, wrap, and keep the button on screen. A glass effect that only works at one width is a poster, not a form. The contrast note is the piece to reread when you reuse this shell for [signup](/blog/shared-login-and-signup-layout).",
      },
      {
        type: "note",
        title: "Soft light, hard text",
        text: "The photograph can be dreamy. The email address the visitor is typing cannot. When those two goals fight, keep the photograph behind the card and the characters on a dark field.",
      },
    ],
  },
];
