import devPfp from "../assets/pfp.webp";
import ThemeToggle from "./ThemeToggle";
import InteractiveDesigns from "./InteractiveDesigns";
import { Tooltip } from "cloudui-react";
import BuddyChat from "./Buddy/BuddyChat";

function Heading() {
    return (
        <div id="about" className="mt-24">
            <div className="max-w-2xl mx-auto px-8">
                <h1 className="sr-only">Thristan Dave Bumagat, Full-stack Developer</h1>
                <div className="flex flex-row items-center justify-between">
                    <div className="flex flex-row items-center gap-4">
                        <img
                            className="w-20 rounded-full"
                            src={devPfp}
                            alt="Thristan Dave Bumagat"
                            width={80}
                            height={80}
                        />
                    </div>
                    <ThemeToggle />
                </div>
                <div className="mt-4 flex flex-row gap-2 items-center">
                    <Tooltip content="GitHub" placement="left">
                        <a className="font-medium text-xs text-(--muted)" href="https://github.com/3stannn">3stannn</a>
                    </Tooltip>
                    <span className="font-medium text-xs text-(--muted)">/</span>
                    <Tooltip content="X">
                        <a className="font-medium text-xs text-(--muted)" href="https://x.com/kodekzz">kodekzz</a>
                    </Tooltip>
                    <span className="font-medium text-xs text-(--muted)">/</span>
                    <Tooltip content="LinkedIn">
                        <a className="font-medium text-xs text-(--muted)" href="https://www.linkedin.com/in/thristandavebumagat/">in/thristandavebumagat</a>
                    </Tooltip>
                </div>
                <div className="mt-4 flex flex-col gap-4">
                    <span className="font-medium text-sm text-(--muted)">
                        I'm <span className="text-(--fg)!">Thristan</span>, a freelance developer and 3rd-year Computer Science
                        student working toward becoming a software engineer. I build clean
                        full-stack platforms, connect frontier AI models to agentic tooling,
                        and design normalized relational backends.
                    </span>
                    <span className="font-medium text-sm text-(--muted)">
                        I built <span className="text-(--fg)!">Dynamic Isle</span>, a desktop island for Windows. It's a small
                        pill at the top of the screen that holds media controls, a per-app
                        sound mixer, clipboard history, timers, a CPU and memory monitor, AI
                        usage tracking, a teleprompter and live notification previews.{" "}
                        <Tooltip content="Dynamic Isle" placement="bottom">
                            <a href="https://trydynamicisle.vercel.app/"
                                target="_blank"
                                className="text-(--fg)!">
                                Check it Out!</a>
                        </Tooltip>
                    </span>
                </div>
                <div className="mt-8">
                </div>
                <InteractiveDesigns />
            </div>
            <div className="pointer-events-none fixed inset-0 z-60 flex items-end justify-end p-4 sm:p-6">
                <BuddyChat />
            </div>
        </div>
    );
}
export default Heading;
