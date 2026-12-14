import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChainOfThought, ChainOfThoughtStep, CloudBuddy, playPop } from "cloudui-react";
import { buildAnswer, lookupNetwork, readDevice } from "./browserInfo";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STEPS = [
    { id: "question", label: "Reading your question" },
    { id: "network", label: "Tracing your connection" },
    { id: "place", label: "Locating you" },
    { id: "device", label: "Inspecting your device" },
    { id: "browser", label: "Reading your browser" },
    { id: "clock", label: "Checking your clock" },
];

const MOBILE_QUERY = "(max-width: 639px)";

// phones get a full-screen layout instead of the thought bubble
function useIsMobile() {
    const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
    useEffect(() => {
        const mq = window.matchMedia(MOBILE_QUERY);
        const onChange = () => setMobile(mq.matches);
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);
    return mobile;
}

const TYPE_MS = 28; // per character
const HOLD_MS = 1500; // pause after a sentence finishes typing

// The buddy asks for a question, thinks out loud in a thought bubble (CloudUI ChainOfThought),
// then answers with what the browser leaks on its own — and never the question itself.
function BuddyChat() {
    const [open, setOpen] = useState(false);
    const [phase, setPhase] = useState("idle"); // idle | thinking | answering | done
    const [question, setQuestion] = useState("");
    const [asked, setAsked] = useState("");
    const [steps, setSteps] = useState([]);
    const [cotOpen, setCotOpen] = useState(true);
    const [typed, setTyped] = useState("");
    const runRef = useRef(0);
    const inputRef = useRef(null);
    const rootRef = useRef(null);
    const isMobile = useIsMobile();

    const reset = useCallback(() => {
        runRef.current += 1; // cancels any run in flight
        setPhase("idle");
        setQuestion("");
        setAsked("");
        setSteps([]);
        setCotOpen(true);
        setTyped("");
    }, []);

    const close = useCallback(() => {
        setOpen(false);
        reset();
    }, [reset]);

    const toggle = () => {
        if (open) {
            close();
        } else {
            setOpen(true);
            playPop();
        }
    };

    useEffect(() => {
        if (open && phase === "idle") inputRef.current?.focus();
    }, [open, phase]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && close();
        const onDown = (e) => {
            if (isMobile) return; // the full-screen layout closes from its own button
            if (rootRef.current && !rootRef.current.contains(e.target)) close();
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("click", onDown);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("click", onDown);
        };
    }, [open, close, isMobile]);

    // keep the page from scrolling under the full-screen layout
    useEffect(() => {
        if (!open || !isMobile) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, [open, isMobile]);

    const setStep = (id, patch) =>
        setSteps((prev) => {
            const exists = prev.some((s) => s.id === id);
            const base = STEPS.find((s) => s.id === id);
            return exists
                ? prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
                : [...prev, { ...base, ...patch }];
        });

    const run = async (text) => {
        const run = ++runRef.current;
        const alive = () => runRef.current === run;

        setAsked(text);
        setPhase("thinking");
        setCotOpen(true);
        setSteps([]);

        const networkPromise = lookupNetwork();
        const dev = readDevice();

        // thinking only shows what it is doing; what it found waits for the answer
        const order = STEPS.map((st) => st.id);
        let net = null;
        for (const id of order) {
            setStep(id, { status: "active" });
            if (id === "network") {
                net = await Promise.all([networkPromise, sleep(900)]).then(([n]) => n);
            } else {
                await sleep(650);
            }
            if (!alive()) return;
            const failed = (id === "network" || id === "place") && !net;
            setStep(id, { status: failed ? "error" : "done" });
        }

        await sleep(500);
        if (!alive()) return;

        const lines = buildAnswer(net, dev);
        setCotOpen(false);
        setPhase("answering");

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            for (let c = 1; c <= line.length; c++) {
                setTyped(line.slice(0, c));
                await sleep(TYPE_MS);
                if (!alive()) return;
            }
            if (i < lines.length - 1) {
                await sleep(HOLD_MS);
                if (!alive()) return;
            }
        }
        setPhase("done");
    };

    const onSubmit = (e) => {
        e.preventDefault();
        const text = question.trim();
        if (!text) return;
        run(text);
    };

    return (
        <div ref={rootRef} className="pointer-events-auto relative flex flex-col items-end">
            {open && isMobile && createPortal(
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Ask the buddy"
                    className="buddy-overlay fixed inset-0 z-80 flex flex-col bg-(--bg)/75 text-(--fg) backdrop-blur-2xl"
                >
                    <div className="flex justify-end p-4">
                        <button
                            type="button"
                            onClick={close}
                            aria-label="Close"
                            className="flex size-10 cursor-pointer items-center justify-center rounded-full text-(--muted) transition-colors active:bg-(--line)"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                                <path d="M6 6l12 12M18 6L6 18" />
                            </svg>
                        </button>
                    </div>
                    <div className="flex flex-1 flex-col justify-center overflow-y-auto px-8 pb-24">
                        {phase === "idle" ? (
                            <form onSubmit={onSubmit} className="flex flex-col">
                                <label htmlFor="buddy-question-mobile" className="text-xl font-medium leading-tight">
                                    ask or tell me anything
                                </label>
                                <textarea
                                    id="buddy-question-mobile"
                                    ref={inputRef}
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) onSubmit(e);
                                    }}
                                    enterKeyHint="send"
                                    maxLength={200}
                                    rows={3}
                                    className="mt-3 w-full resize-none bg-transparent text-base text-(--fg) caret-(--fg) outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={!question.trim()}
                                    className="mt-3 h-8 self-end cursor-pointer rounded-full bg-(--fg) px-4 text-xs font-medium text-(--bg) transition-opacity disabled:opacity-0"
                                >
                                    Ask
                                </button>
                            </form>
                        ) : (
                            <div className="flex flex-col">
                                <span className="line-clamp-2 break-words text-xs text-(--muted)">{asked}</span>
                                {phase === "thinking" ? (
                                    <div className="mt-4">
                                        <ChainOfThought thinking pattern="spiral" open>
                                            {steps.map((s) => (
                                                <ChainOfThoughtStep key={s.id} label={s.label} status={s.status} />
                                            ))}
                                        </ChainOfThought>
                                    </div>
                                ) : (
                                    <p aria-live="polite" className="mt-4 min-h-[4em] break-words text-lg font-medium leading-snug">
                                        {typed}
                                        {phase === "answering" && <span className="buddy-caret" aria-hidden="true" />}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>,
                document.body,
            )}
            {open && !isMobile && (
                <div className="buddy-thought mb-1 sm:mr-6 flex flex-col items-end">
                    <div
                        role="dialog"
                        aria-label="Ask the buddy"
                        className="buddy-bubble max-h-[calc(100dvh-10rem)] w-[min(400px,calc(100vw-2rem))] overflow-y-auto rounded-2xl bg-(--bg) p-4 [scrollbar-width:none] text-(--fg)"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium">
                                {phase === "idle" ? "Ask or tell me anything" : phase === "thinking" ? "Buddy is thinking" : "Buddy says"}
                            </span>
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Close"
                                className="-mr-1 flex size-6 pointer-coarse:size-8 cursor-pointer items-center justify-center rounded-full text-(--muted) transition-colors hover:bg-(--line) hover:text-(--fg)"
                            >
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </div>

                        {phase === "idle" ? (
                            <form onSubmit={onSubmit} className="mt-3 flex flex-col">
                                <textarea
                                    id="buddy-question"
                                    aria-label="Your question"
                                    ref={inputRef}
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && !e.shiftKey) onSubmit(e);
                                    }}
                                    placeholder="What's on your mind?"
                                    maxLength={200}
                                    rows={2}
                                    className="mt-1 w-full resize-none bg-transparent text-base sm:text-xs text-(--fg) outline-none placeholder:text-(--muted)"
                                />
                                <div className="mt-2 flex items-center justify-between">
                                    <span className="text-xs text-(--muted) pointer-coarse:invisible">Enter to send</span>
                                    <button
                                        type="submit"
                                        disabled={!question.trim()}
                                        className="h-6 pointer-coarse:h-8 pointer-coarse:px-4 cursor-pointer rounded-full bg-(--fg) px-2.5 text-xs font-medium text-(--bg) transition-opacity disabled:cursor-default disabled:opacity-30"
                                    >
                                        Ask
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="mt-3 flex flex-col gap-3">
                                <div className="flex flex-col">
                                    <span className="text-xs text-(--muted)">Your question</span>
                                    <span className="mt-1 line-clamp-2 break-words text-xs">{asked}</span>
                                </div>
                                <ChainOfThought
                                    thinking={phase === "thinking"}
                                    pattern="spiral"
                                    open={cotOpen}
                                    onOpenChange={setCotOpen}
                                >
                                    {steps.map((s) => (
                                        <ChainOfThoughtStep key={s.id} label={s.label} status={s.status} />
                                    ))}
                                </ChainOfThought>
                                {phase !== "thinking" && (
                                    <div aria-live="polite" className="flex flex-col gap-3">
                                        <p className="min-h-[3.25em] break-words text-xs leading-relaxed">
                                            {typed}
                                            {phase === "answering" && <span className="buddy-caret" aria-hidden="true" />}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    {/* the trail of little bubbles that makes it a thought */}
                    <span aria-hidden="true" className="buddy-dot buddy-dot-1 mr-6 mt-2 size-3.5 rounded-full bg-(--bg)" />
                    <span aria-hidden="true" className="buddy-dot buddy-dot-2 mr-3 mt-1 size-2 rounded-full bg-(--bg)" />
                </div>
            )}
            <button
                type="button"
                onClick={toggle}
                aria-label={open ? "Close the buddy chat" : "Ask the buddy something"}
                aria-expanded={open}
                className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-(--muted)"
            >
                <CloudBuddy shape="blob" size="sm" />
            </button>
        </div>
    );
}

export default BuddyChat;
