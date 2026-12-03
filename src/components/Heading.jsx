import devPfp from "../assets/pfp.webp";
import ThemeToggle from "./ThemeToggle";
import InteractiveDesigns from "./InteractiveDesigns";

function Heading() {
    return (
        <div id="about" className="mt-24">
            <div className="max-w-2xl mx-auto px-8">
                <div className="flex flex-row items-center justify-between">
                    <div className="flex flex-row items-center gap-4">
                        <img
                            className="w-20 rounded-full"
                            src={devPfp}
                            alt="Developer Profile"
                            width={80}
                            height={80}
                        />
                    </div>
                    <ThemeToggle />
                </div>
                <div className="mt-4 flex flex-row gap-2 items-center">
                    <a className="font-medium text-xs text-(--muted)" href="https://github.com/3stannn" data-tooltip="GitHub">3stannn</a>
                    <span className="font-medium text-xs text-(--muted)">/</span>
                    <a className="font-medium text-xs text-(--muted)" href="https://x.com/kodekzz" data-tooltip="X">kodekzz</a>
                    <span className="font-medium text-xs text-(--muted)">/</span>
                    <a className="font-medium text-xs text-(--muted)" href="https://www.linkedin.com/in/thristandavebumagat/" data-tooltip="Linkdin">in/thristandavebumagat</a>
                </div>
                <div className="mt-4 flex flex-col gap-4">
                    <span className="font-medium text-sm text-(--muted)">
                        I'm <span className="text-(--fg)!">Thristan</span>, a freelance developer and 3rd-year Computer Science
                        student working toward becoming a software engineer. I build clean
                        full-stack platforms, connect frontier AI models to agentic tooling,
                        and design normalized relational backends. <br />
                    </span>
                    <span className="font-medium text-sm text-(--muted)">
                        I built <span className="text-(--fg)!">Dynamic Isle</span>, a desktop island for Windows. It's a small
                        pill at the top of the screen that holds media controls, a per-app
                        sound mixer, clipboard history, timers, a CPU and memory monitor, AI
                        usage tracking, a teleprompter and live notification previews.{" "}
                        <a href="https://trydynamicisle.vercel.app/"
                            target="_blank"
                            data-tooltip="Dynamic Isle"
                            className="text-(--fg)!">
                            Check it Out!</a>
                    </span>
                </div>
                <div className="mt-8">
                </div>
                <InteractiveDesigns />
            </div>
        </div>
    );
}
export default Heading;
