// Contact links, shared by the Gemini prompt (api/buddy.js) and the links in the chat.
// Facts about Thristan live in about-me.json. Runs in Node too, so no JSX and no Vite-only imports here.

// the resume's href is a bundled asset, so BuddyText fills it in
export const links = {
    email: { label: "Email", text: "thristandave12@gmail.com", href: "mailto:thristandave12@gmail.com" },
    github: { label: "GitHub", text: "@3stannn", href: "https://github.com/3stannn" },
    x: { label: "X", text: "@kodekzz", href: "https://x.com/kodekzz" },
    linkedin: { label: "LinkedIn", text: "in/thristandavebumagat", href: "https://www.linkedin.com/in/thristandavebumagat/" },
    resume: { label: "Resume", text: "resume" },
};

/** "https://example.com/" → "example.com", the way the buddy writes a project's site. */
export const siteName = (url) => new URL(url).host;
