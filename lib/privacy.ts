import type { PostBlock } from "@/lib/posts";

export const privacyUpdated = "2026-11-02";

export const privacyBlocks: PostBlock[] = [
  {
    type: "paragraph",
    text: "This Privacy Policy explains what information CodeAndBuild collects when you visit codeandbuild.tech, how cookies and Google AdSense advertising work on this site, how we keep information safe, and the choices you have. Please read it together with our [Terms of Service](/terms).",
  },
  {
    type: "note",
    title: "Advertising disclosure",
    text: "This site uses Google AdSense to show advertisements. Google and other third-party vendors use cookies to serve ads based on your visits to this and other websites. You can opt out of personalized advertising at any time, as explained below.",
  },
  {
    type: "heading",
    level: 2,
    id: "who-we-are",
    text: "Who we are",
  },
  {
    type: "paragraph",
    text: "CodeAndBuild is a web development and AI integration studio and publication operated by Ram Lian Cung. In this policy, \"we\", \"us\", and \"our\" mean the operator of codeandbuild.tech. For privacy questions or requests, use the [contact form](/contact) and choose a subject that starts with \"Privacy\".",
  },
  {
    type: "heading",
    level: 2,
    id: "information-we-collect",
    text: "Information we collect",
  },
  {
    type: "paragraph",
    text: "You do not need an account to read this site, and we do not sell products here. We collect information only in the following ways.",
  },
  {
    type: "list",
    ordered: false,
    items: [
      "**Messages you send us.** When you use the contact form, we receive your name, email address, subject, and message so we can reply.",
      "**Server logs.** Our hosting provider records technical data for each request, such as IP address, browser type, referring page, date and time, and the page requested. These logs keep the site running and secure.",
      "**Analytics.** We use Vercel Web Analytics to count page views and see which guides are read. It works without cookies and reports aggregated numbers, not individual profiles. We also keep a simple read count for each guide: a number per page per day, with no IP address, cookie, or other personal information attached.",
      "**Advertising data.** When an ad loads, Google and its partners may collect a cookie ID, device and browser information, IP address, and the pages you view, as described in the Google AdSense section.",
      "**Language preference.** If you choose a language from the translate menu, Google Translate stores your choice in a cookie named googtrans so the page stays in that language.",
    ],
  },
  {
    type: "paragraph",
    text: "We do not knowingly collect sensitive information such as health data, financial account numbers, or government ID numbers. Please do not send that kind of information through the contact form.",
  },
  {
    type: "heading",
    level: 2,
    id: "cookies",
    text: "Cookies and similar technologies",
  },
  {
    type: "paragraph",
    text: "A cookie is a small text file stored on your device by a website or a service. Similar technologies include web beacons, pixels, and local storage. This site does not use cookies for logins. Cookies on this site are used for:",
  },
  {
    type: "table",
    headers: ["Type", "Set by", "Purpose"],
    rows: [
      ["Advertising", "Google and its partners", "Show ads, limit how often you see an ad, measure ad performance, and, where allowed, personalize ads."],
      ["Preference", "Google Translate", "Remember the language you selected."],
    ],
  },
  {
    type: "paragraph",
    text: "You can block or delete cookies in your browser settings. The guides still work without cookies. Ads may be less relevant, and a translated page may switch back to English.",
  },
  {
    type: "heading",
    level: 2,
    id: "google-adsense",
    text: "Google AdSense and third-party vendors",
  },
  {
    type: "paragraph",
    text: "We use Google AdSense, a third-party advertising service provided by Google LLC, to display ads on this site.",
  },
  {
    type: "list",
    ordered: false,
    items: [
      "Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.",
      "Google's use of advertising cookies, including the DoubleClick cookie, enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.",
      "Other third-party vendors and ad networks may also use cookies to serve ads on this site. You can see and control the ad technology providers Google works with through Google's ad settings.",
      "Users may opt out of personalized advertising by visiting [Google Ads Settings](https://adssettings.google.com). You can also opt out of a third-party vendor's use of cookies for personalized advertising by visiting [www.aboutads.info](https://www.aboutads.info/choices/).",
    ],
  },
  {
    type: "paragraph",
    text: "Read [Google's Privacy Policy](https://policies.google.com/privacy), [how Google uses cookies in advertising](https://policies.google.com/technologies/ads), and [how Google uses information from sites that use its services](https://policies.google.com/technologies/partner-sites).",
  },
  {
    type: "heading",
    level: 2,
    id: "consent",
    text: "Consent for visitors in the EEA, UK, and Switzerland",
  },
  {
    type: "paragraph",
    text: "Where the law requires consent before advertising cookies are used, consent is requested through a Google-certified consent message when you first visit. You can accept or decline personalized advertising. If you decline, Google may still show non-personalized ads, which use cookies for frequency capping, aggregated reporting, and fraud prevention. You can change your choice later from the consent message or by clearing cookies for this site.",
  },
  {
    type: "heading",
    level: 2,
    id: "service-providers",
    text: "Service providers we use",
  },
  {
    type: "table",
    headers: ["Provider", "What it does", "Data involved"],
    rows: [
      ["Vercel", "Hosts the website and provides Web Analytics", "Server logs and aggregated page views"],
      ["Google AdSense", "Serves advertisements", "Cookie IDs, device data, pages viewed"],
      ["Google Translate", "Translates pages on request", "Page text and the language cookie"],
      ["FormSubmit", "Delivers contact form messages to our inbox", "Name, email, subject, and message you send"],
      ["Upstash", "Stores published guides, their images, and read counts", "Guide content, and a number per page per day with no personal data"],
    ],
  },
  {
    type: "paragraph",
    text: "The CodeAndBuild AI Generator at app.codeandbuild.tech is a separate application. Prompts you submit there are processed to generate the result you asked for, and the rules for using it are in our [Terms of Service](/terms).",
  },
  {
    type: "heading",
    level: 2,
    id: "how-we-use-information",
    text: "How we use information",
  },
  {
    type: "list",
    ordered: false,
    items: [
      "To publish the site and keep it available and fast.",
      "To protect the site against abuse, spam, and attacks, and to fix errors.",
      "To show advertisements and understand how they perform.",
      "To understand which guides are useful so we can write better ones.",
      "To read and reply to messages you send us.",
    ],
  },
  {
    type: "heading",
    level: 2,
    id: "how-we-share-information",
    text: "How we share information",
  },
  {
    type: "paragraph",
    text: "We share information only with the service providers listed above, so they can perform their service, and when the law requires it or to respond to a valid legal request. We do not sell your personal information, and we do not share it for money.",
  },
  {
    type: "heading",
    level: 2,
    id: "data-safety",
    text: "How we keep data safe",
  },
  {
    type: "list",
    ordered: false,
    items: [
      "The whole site is served over HTTPS, so data between your browser and the site is encrypted.",
      "We do not run a user database or store passwords. The demo tools on this site, such as the glass login and code generator, work in your browser and do not send what you type to us.",
      "API keys and secrets stay on the server and are never placed in code that runs in your browser.",
      "Contact messages are kept in a private inbox that only the site operator can access.",
      "We collect the minimum information needed, and delete messages when they are no longer needed.",
    ],
  },
  {
    type: "paragraph",
    text: "No method of transmission or storage is completely secure, but we take reasonable steps to protect the information we hold.",
  },
  {
    type: "heading",
    level: 2,
    id: "data-retention",
    text: "Data retention",
  },
  {
    type: "paragraph",
    text: "Server logs are kept for a limited operational period and then deleted or aggregated. Contact messages are kept as long as needed to handle your request and keep a record of the reply. Cookie lifetimes are set by the provider that creates the cookie.",
  },
  {
    type: "heading",
    level: 2,
    id: "your-rights",
    text: "Your rights and choices",
  },
  {
    type: "list",
    ordered: false,
    items: [
      "**Opt out of personalized ads** at [Google Ads Settings](https://adssettings.google.com), [aboutads.info](https://www.aboutads.info/choices/), the [Network Advertising Initiative](https://optout.networkadvertising.org/), or, in Europe, [Your Online Choices](https://www.youronlinechoices.eu/).",
      "**Control cookies** in your browser by blocking third-party cookies or clearing cookies for this site.",
      "**Access, correct, or delete** a message you sent us. Ask through the [contact form](/contact) and we will respond within 30 days.",
      "Depending on where you live, such as the EU, UK, or California, you may have additional rights, including the right to object to processing or to complain to a data protection authority.",
    ],
  },
  {
    type: "heading",
    level: 2,
    id: "children",
    text: "Children's privacy",
  },
  {
    type: "paragraph",
    text: "This site is written for developers and creators and is not directed at children under 13. We do not knowingly collect personal information from children. If you believe a child has sent us personal information, tell us through the [contact form](/contact) and we will delete it.",
  },
  {
    type: "heading",
    level: 2,
    id: "international",
    text: "International visitors",
  },
  {
    type: "paragraph",
    text: "Our hosting and advertising providers, including Vercel and Google, may process information in the United States and other countries where they operate. Those countries may have data protection rules that differ from the rules where you live.",
  },
  {
    type: "heading",
    level: 2,
    id: "changes",
    text: "Changes to this policy",
  },
  {
    type: "paragraph",
    text: "When this policy changes, we update the effective date at the top of this page. If a change materially affects how we use information, we will describe it on this page.",
  },
  {
    type: "heading",
    level: 2,
    id: "contact",
    text: "Contact",
  },
  {
    type: "paragraph",
    text: "For privacy questions or requests, send a message through the [contact form](/contact) with a subject that starts with \"Privacy\". If your question is about a specific page, include its URL.",
  },
];
