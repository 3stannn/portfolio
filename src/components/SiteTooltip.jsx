import { useEffect, useRef } from "react";

const TRIGGER = "a[href], [data-tooltip]";
const EDGE = 8;
const GAP = 6; // .site-tooltip padding-block
const PAD_X = 22; // .site-tooltip-bubble horizontal padding
const PAD_Y = 14; // .site-tooltip-bubble vertical padding
const POINTER_OFFSET_X = 16;
const POINTER_CLEARANCE_BELOW = 14;
const SHOW_DELAY = 140;
const HIDE_DELAY = 150;
// How quickly the tooltip catches up to its target, per second. Higher is tighter.
const FOLLOW = 40;
const MORPH = { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
const TEXT_IN = { duration: 200, easing: "ease-out" };

function SiteTooltip() {
    const tooltipRef = useRef(null);

    useEffect(() => {
        const tooltip = tooltipRef.current;
        const bubble = tooltip.firstElementChild;
        const text = bubble.firstElementChild;
        const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
        const listeners = new AbortController();
        const options = { signal: listeners.signal };
        const pos = { x: 0, y: 0 };
        const goal = { x: 0, y: 0 };
        let hovered = null;
        let focused = null;
        let active = null;
        let dismissed = null;
        let pointer = null;
        let visible = false;
        let hasLabel = false;
        let rect = null;
        let size = { w: 0, h: 0 };
        let viewW = 0;
        let viewH = 0;
        let frame = 0;
        let measureFrame = 0;
        let last = 0;
        let timer;

        function readViewport() {
            viewW = document.documentElement.clientWidth;
            viewH = document.documentElement.clientHeight;
        }

        function setVisible(next) {
            if (visible === next) return;
            visible = next;
            tooltip.dataset.visible = String(next);
        }

        function write() {
            tooltip.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        }

        // Frame-rate independent easing toward the goal; stops itself once settled.
        function tick(now) {
            const k = 1 - Math.exp((-FOLLOW * Math.min(now - last, 50)) / 1000);
            last = now;
            pos.x += (goal.x - pos.x) * k;
            pos.y += (goal.y - pos.y) * k;

            if (Math.abs(goal.x - pos.x) < 0.1 && Math.abs(goal.y - pos.y) < 0.1) {
                pos.x = goal.x;
                pos.y = goal.y;
                frame = 0;
            } else {
                frame = requestAnimationFrame(tick);
            }
            write();
        }

        function moveTo(x, y, instant) {
            goal.x = x;
            goal.y = y;
            if (instant || !motion.matches) {
                cancelAnimationFrame(frame);
                frame = 0;
                pos.x = x;
                pos.y = y;
                write();
            } else if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        }

        // Reads the label and measures it. Only runs when the trigger or its label changes.
        function syncLabel() {
            const label = active.dataset.tooltip || active.getAttribute("aria-label") || active.textContent.trim();
            hasLabel = Boolean(label);
            if (!label || text.textContent === label) return;

            const from = size;
            text.textContent = label;
            size = { w: text.offsetWidth + PAD_X, h: text.offsetHeight + PAD_Y };
            bubble.style.width = `${size.w}px`;
            bubble.style.height = `${size.h}px`;

            if (visible && motion.matches) {
                bubble.animate([
                    { width: `${from.w}px`, height: `${from.h}px` },
                    { width: `${size.w}px`, height: `${size.h}px` },
                ], MORPH);
                text.animate([{ opacity: 0, transform: "translateY(3px)" }, { opacity: 1, transform: "none" }], TEXT_IN);
            }
        }

        // Pure arithmetic on cached sizes, so it is cheap enough to run on every pointer move.
        function place(instant = false) {
            if (!active) return;
            const inView = rect.width && rect.height && rect.bottom > 0 && rect.top < viewH
                && rect.right > 0 && rect.left < viewW;
            if (!inView || !hasLabel) {
                setVisible(false);
                return;
            }

            const tipWidth = size.w;
            const tipHeight = size.h + GAP * 2;
            const point = active === pointer?.trigger && (active === hovered || active !== focused) ? pointer : null;
            const anchorTop = point?.y ?? rect.top;
            const anchorBottom = point ? point.y + POINTER_CLEARANCE_BELOW : rect.bottom;
            const spaceAbove = anchorTop - EDGE;
            const spaceBelow = viewH - anchorBottom - EDGE;
            const above = spaceAbove >= tipHeight || (spaceBelow < tipHeight && spaceAbove >= spaceBelow);
            const maxLeft = viewW - tipWidth - EDGE;
            let preferredLeft = (rect.left + rect.right - tipWidth) / 2;
            if (point) {
                const rightOfPointer = point.x + POINTER_OFFSET_X;
                const leftOfPointer = point.x - tipWidth - EDGE;
                preferredLeft = rightOfPointer > maxLeft && leftOfPointer >= EDGE ? leftOfPointer : rightOfPointer;
            }
            const left = Math.max(EDGE, Math.min(preferredLeft, maxLeft));
            const top = Math.max(EDGE, Math.min(above ? anchorTop - tipHeight : anchorBottom, viewH - tipHeight - EDGE));

            const placement = above ? "above" : "below";
            if (tooltip.dataset.placement !== placement) tooltip.dataset.placement = placement;

            const appearing = !visible;
            if (appearing) {
                // Grow out of the pointer (or the trigger's center when focused).
                const originX = point ? point.x - left : tipWidth / 2;
                bubble.style.setProperty("--tooltip-origin-x", `${Math.max(0, Math.min(originX, tipWidth))}px`);
            }
            moveTo(left, top, instant || appearing);
            setVisible(true);
        }

        const labelObserver = new MutationObserver(() => {
            if (!active) return;
            syncLabel();
            place();
        });

        function show(trigger) {
            labelObserver.disconnect();
            active = trigger;
            labelObserver.observe(trigger, { attributeFilter: ["data-tooltip", "aria-label"] });
            syncLabel();
            rect = trigger.getBoundingClientRect();
            place();
        }

        function hide() {
            labelObserver.disconnect();
            active = null;
            cancelAnimationFrame(frame);
            frame = 0;
            setVisible(false);
        }

        function update() {
            clearTimeout(timer);
            if (dismissed !== hovered && dismissed !== focused) dismissed = null;
            const trigger = hovered || focused;

            if (!trigger || trigger === dismissed) {
                // Allow time to cross from the trigger into the tooltip, or onto a neighbouring link.
                timer = setTimeout(hide, HIDE_DELAY);
                return;
            }

            if (trigger === active) {
                place();
                return;
            }

            // Already open: glide straight to the next trigger instead of closing and reopening.
            if (visible || trigger === focused) show(trigger);
            else timer = setTimeout(() => show(trigger), SHOW_DELAY);
        }

        function dismiss() {
            dismissed = hovered || focused;
            clearTimeout(timer);
            hide();
        }

        function onPointerOver(event) {
            if (event.pointerType === "touch") return;
            if (tooltip.contains(event.target)) {
                hovered = active;
                update();
                return;
            }

            const trigger = event.target.closest?.(TRIGGER);
            if (!trigger || (trigger === hovered && tooltip.dataset.tracking === "true")) return;
            hovered = trigger;
            pointer = { trigger, x: event.clientX, y: event.clientY };
            tooltip.dataset.tracking = "true";
            update();
        }

        function onPointerMove(event) {
            if (event.pointerType === "touch") return;
            if (!hovered?.contains(event.target)) {
                if (focused?.contains(event.target)) onPointerOver(event);
                return;
            }
            pointer = { trigger: hovered, x: event.clientX, y: event.clientY };
            if (hovered === active) place();
        }

        function onPointerOut(event) {
            if (event.pointerType === "touch" || !hovered) return;
            if (hovered.contains(event.relatedTarget) || tooltip.contains(event.relatedTarget)) return;
            if (!hovered.contains(event.target) && !tooltip.contains(event.target)) return;
            hovered = null;
            tooltip.dataset.tracking = "false";
            update();
        }

        function onFocusIn(event) {
            if (!event.target.matches(TRIGGER) || !event.target.matches(":focus-visible")) return;
            focused = event.target;
            hovered = null;
            pointer = null;
            tooltip.dataset.tracking = "false";
            update();
        }

        function onFocusOut(event) {
            if (event.target !== focused) return;
            focused = null;
            update();
        }

        // Re-measure at most once per frame, and stay pinned to the trigger while scrolling.
        function onViewportChange(event) {
            if (event.type === "resize") readViewport();
            if (!active || measureFrame) return;
            measureFrame = requestAnimationFrame(() => {
                measureFrame = 0;
                if (!active) return;
                rect = active.getBoundingClientRect();
                place(true);
            });
        }

        readViewport();
        document.addEventListener("pointerover", onPointerOver, options);
        document.addEventListener("pointerout", onPointerOut, options);
        document.addEventListener("pointermove", onPointerMove, { ...options, passive: true });
        document.addEventListener("focusin", onFocusIn, options);
        document.addEventListener("focusout", onFocusOut, options);
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") dismiss();
        }, options);
        document.addEventListener("click", (event) => {
            if (event.target.closest?.("a[href]")) dismiss();
        }, options);
        window.addEventListener("scroll", onViewportChange, { ...options, capture: true, passive: true });
        window.addEventListener("resize", onViewportChange, options);

        return () => {
            listeners.abort();
            cancelAnimationFrame(measureFrame);
            clearTimeout(timer);
            hide();
        };
    }, []);

    return (
        // The links and controls already provide their own accessible names.
        <div ref={tooltipRef} className="site-tooltip" role="tooltip" aria-hidden="true">
            <span className="site-tooltip-bubble">
                <span className="site-tooltip-text" />
            </span>
        </div>
    );
}

export default SiteTooltip;
