import projects, { projectPath } from "../Projects/projectsData";
import resumeUrl from "../../assets/docs/resume.pdf?url";
import { links, siteName } from "./profile";

// Everything the buddy can link to, keyed by how it is written in a reply.
// Links only ever come from here, so Gemini can't send a visitor anywhere else.
const targets = new Map();
for (const { title, slug, site } of projects) {
    targets.set(title.toLowerCase(), { href: projectPath(slug) });
    targets.set(siteName(site).toLowerCase(), { href: site, newTab: true });
}
for (const [id, { text, href = resumeUrl }] of Object.entries(links)) {
    targets.set(text.toLowerCase(), { href, newTab: id !== "email" });
}

const names = [...targets.keys()]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"));
const PATTERN = new RegExp(`(?<![\\w@/.-])(${names.join("|")})(?![\\w@/-])`, "gi");

/** A reply as text, with the names it mentions turned into links. */
function BuddyText({ children }) {
    // split() with a capture group puts the matches at the odd indexes
    return children.split(PATTERN).map((part, i) => {
        if (i % 2 === 0) return part;
        const { href, newTab } = targets.get(part.toLowerCase());
        return (
            <a
                key={i}
                href={href}
                {...(newTab && { target: "_blank", rel: "noopener" })}
                className="no-underline underline! decoration-(--muted) underline-offset-2 text-(--fg)! transition-colors hover:decoration-(--fg)"
            >
                {part}
            </a>
        );
    });
}

export default BuddyText;
