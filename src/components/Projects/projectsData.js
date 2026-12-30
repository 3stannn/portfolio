const genesisWeb = new URL("../../assets/projects/aws-lc-genesis/genesis-web.png", import.meta.url).href;
const genesisWeb2 = new URL("../../assets/projects/aws-lc-genesis/genesis-web2.png", import.meta.url).href;
const genesisWeb3 = new URL("../../assets/projects/aws-lc-genesis/genesis-web3.png", import.meta.url).href;

const cloudUiWeb = new URL("../../assets/projects/cloud-ui/cloud-ui-web.png", import.meta.url).href;
const cloudUiWeb2 = new URL("../../assets/projects/cloud-ui/cloud-ui-web2.png", import.meta.url).href;
const cloudUiWeb3 = new URL("../../assets/projects/cloud-ui/cloud-ui-web3.png", import.meta.url).href;

const dynamicIsleWeb = new URL("../../assets/projects/dynamic-isle/dynamic-isle-web.webp", import.meta.url).href;
const dynamicIsle2 = new URL("../../assets/projects/dynamic-isle/dynamic-isle2.webp", import.meta.url).href;

const tallyWeb = new URL("../../assets/projects/tally/tally-web.webp", import.meta.url).href;
const tallyWeb2 = new URL("../../assets/projects/tally/tally2.webp", import.meta.url).href;
const tallyWeb3 = new URL("../../assets/projects/tally/tally3.webp", import.meta.url).href;

// PNG covers are only used as link-preview images (some unfurlers don't accept WebP); the page never loads them.
const genesisShare = new URL("../../assets/projects/aws-lc-genesis/genesis-web.png", import.meta.url).href;
const cloudUiShare = new URL("../../assets/projects/cloud-ui/cloud-ui-web.png", import.meta.url).href;
const dynamicIsleShare = new URL("../../assets/projects/dynamic-isle/dynamic-isle-web.png", import.meta.url).href;
const tallyShare = new URL("../../assets/projects/tally/tally-web.png", import.meta.url).href;

// `image`: import a screenshot from src/assets (default import, no braces) or use a URL.
//   The cover keeps its aspect ratio within the available card width and height.
// `shareImage`: optional link-preview image; defaults to the cover.
// `background`: a CSS color/gradient, used as the card when there's no image.

const projects = [
    {
        slug: "aws-genesis",
        title: "AWSLC Genesis",
        role: "Full-stack Developer",
        period: "December 2026",
        tags: ["Student Club Website", "Community"],
        site: "https://aws-genesis.dev/",
        summary:
            "The official website for AWS Learning Club Genesis, bringing together club updates, upcoming events, and cloud learning resources in one place.",
        contributions: [
            "Served as the project's top contributor, driving core development across both the frontend and backend.",
            "Built the interactive frontend and custom animations to keep the site responsive and engaging across devices.",
            "Developed the backend features and API integrations powering the club's dynamic content and workflows.",
        ],
        image: [genesisWeb, genesisWeb2, genesisWeb3],
        shareImage: genesisShare,
        coverSize: { width: 1920, height: 1080 },
        background: "#F6F6F6",
    },
    {
        slug: "cloud-ui",
        title: "CloudUI",
        role: "Design Engineer",
        period: "December 2026",
        tags: ["UI Components", "Spatial Sound"],
        site: "https://cloudui-ten.vercel.app/",
        summary:
            "An open-source library of monochrome React components with built-in UI sounds. Each sound is synthesized live with the Web Audio API and plays from where you click on the screen.",
        contributions: [
            "Designed and built 56 React components with Tailwind CSS v4, including everyday inputs and playful pieces like a cassette player, a flip clock and a receipt printer.",
            "Wrote a sound engine with 16 synthesized sounds and no audio files. It places each sound using timing, treble and volume differences between the left and right ears, so it seems to come from the pointer or the focused element.",
            "Published it to npm as cloudui-react under the MIT license, with cui-prefixed styles that leave the host app's fonts and colors alone, plus a documentation site on Vercel.",
        ],
        image: [cloudUiWeb, cloudUiWeb2, cloudUiWeb3],
        shareImage: cloudUiShare,
        coverSize: { width: 1920, height: 1080 },
        background: "#F6F6F6",
    },
    {
        slug: "dynamic-isle",
        title: "Dynamic Isle",
        role: "Solo Developer & Designer",
        period: "November 2026",
        tags: ["Dynamic Island", "Desktop Widget"],
        site: "https://trydynamicisle.vercel.app/",
        summary:
            "A Dynamic Island–style pill for Windows that puts media controls, notifications, clipboard history and a volume mixer at the top of the screen.",
        contributions: [
            "Built the app solo in C# and WPF on .NET, using Win32 APIs for an always-on-top overlay, a tray icon and a clipboard listener.",
            "Designed the UI, animations, app icon and Store art, with panels for media, notifications, clipboard, sound and timers.",
            "Shipped it to the Microsoft Store as an x64/Arm64 package, with license activation through Polar and a marketing site on Vercel.",
        ],
        image: [dynamicIsleWeb, dynamicIsle2],
        shareImage: dynamicIsleShare,
        coverSize: { width: 1920, height: 1080 },
        background: "#F6F6F6",
    },
    {
        slug: "tally",
        title: "Tally",
        role: "Full-Stack Engineer",
        period: "November 2026",
        tags: ["CRM", "Electron", "React Native", "SQLite", "Desktop App"],
        site: "https://usetally-psi.vercel.app/",
        summary:
            "A local-first Windows CRM for solo developers to manage clients, projects, and follow-ups in one place.",
        contributions: [
            "Designed and built a local-only Windows CRM from scratch with Electron, React and TypeScript.",
            "Modeled the data in SQLite with Drizzle ORM, with versioned migrations applied at startup.",
            "Integrated the GitHub API to track repositories, commits and pull requests, and stored tokens securely.",
            "Tally is a desktop CRM for freelance developers. It keeps leads, clients, projects, payments and deadlines in one place, alongside your GitHub repositories, commits and pull requests. All data is stored on your own machine in SQLite, so it works offline and needs no account. I designed and built the whole app myself with Electron, React and TypeScript. That includes the kanban board, the lead pipeline, reminders, licensing, auto-updates and the Windows installer.",
        ],
        image: [tallyWeb, tallyWeb2, tallyWeb3],
        shareImage: tallyShare,
        coverSize: { width: 1920, height: 1080 },
        background: "#F6F6F6",
    },
];

export function projectPath(slug) {
    return `/projects/${slug}/`;
}

export default projects;
