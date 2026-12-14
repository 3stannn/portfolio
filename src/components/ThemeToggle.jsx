import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CloudGlyph, cloudIcons, playSquish, Tooltip } from "cloudui-react";

function getInitialTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.cuiTheme = theme; // CloudUI components follow the site theme
    try {
        localStorage.setItem("theme", theme);
    } catch {
        /* storage unavailable: theme just won't persist */
    }
}

function ThemeToggle() {
    const [theme, setTheme] = useState(getInitialTheme);
    const buttonRef = useRef(null);

    const toggle = () => {
        const next = theme === "dark" ? "light" : "dark";
        // the icon is "on" in light mode (moon), so going light squishes up, going dark squishes down
        playSquish(next === "light" ? undefined : { bend: -3, pitch: -2 }, buttonRef.current);
        const update = () => {
            flushSync(() => setTheme(next));
            applyTheme(next);
        };

        const root = document.documentElement;
        // no element color transitions while switching, so nothing fades mid-reveal
        root.classList.add("theme-switching");
        const done = () => root.classList.remove("theme-switching");

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!document.startViewTransition || reduceMotion) {
            update();
            setTimeout(done, 50);
            return;
        }

        // circle grows out of the button until it covers the farthest corner of the screen
        const rect = buttonRef.current.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y),
        );
        root.style.setProperty("--vt-x", `${x}px`);
        root.style.setProperty("--vt-y", `${y}px`);
        root.style.setProperty("--vt-r", `${radius}px`);

        const transition = document.startViewTransition(update);
        transition.finished.finally(done);
        // safety net: never leave transitions frozen if the view transition stalls
        setTimeout(done, 1000);
    };

    const isDark = theme === "dark";
    const label = isDark ? "Switch to light mode" : "Switch to dark mode";

    return (
        <Tooltip content={label} placement="bottom">
            <button
                ref={buttonRef}
                type="button"
                onClick={toggle}
                className="theme-toggle"
                aria-label={label}
            >
                {/* sun in dark mode, moon in light mode, morphing between them */}
                <CloudGlyph icon={cloudIcons.theme} on={!isDark} size={16} />
            </button>
        </Tooltip>
    );
}

export default ThemeToggle;
