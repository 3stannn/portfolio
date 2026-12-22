import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChainOfThought, ChainOfThoughtStep, CloudBuddy, playPop } from "cloudui-react";
import BuddyText from "./BuddyText";
import { askGemini } from "./askGemini";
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
const REPLY_TYPE_MS = 14; // Gemini's reply is one longer text, so it types faster
const HOLD_MS = 1500; // pause after a sentence finishes typing

// The buddy itself, shrunk to icon size (its smallest preset is 64px wide)
const thinkingBlob = (
    <span aria-hidden="true" className="relative block size-6">
        <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 scale-50 [&_.cloud-buddy-puff]:filter-none!">
            <CloudBuddy shape="blob" size="sm" tricks={false} sound={false} />
        </span>
    </span>
);

// CloudUI always draws its dot loader on an "active" step, so while one runs it is passed as
// "done" with the blob as its icon, keeping the shimmer and aria-current an active step has.
function ThinkingStep({ label, status }) {
    if (status !== "active") return <ChainOfThoughtStep label={label} status={status} />;
    return (
        <ChainOfThoughtStep
            status="done"
            icon={thinkingBlob}
            label={<span className="cui-chain-shimmer">{label}</span>}
            aria-current="step"
        />
    );
}

function Question({ children }) {
    return (
        <p className="max-w-[85%] self-end break-words rounded-2xl bg-(--line)/50 px-3 py-1.5">{children}</p>
    );
}

// The buddy asks for a question, thinks out loud in a thought bubble (CloudUI ChainOfThought),
// then answers with Gemini: a short text reply with links, and the chat goes on from there. When Gemini can't answer (its quota is
// used up, say), it falls back to what the browser leaks on its own — and never the question itself.
function BuddyChat() {
    const [open, setOpen] = useState(false);
    const [phase, setPhase] = useState("idle"); // idle | thinking | answering | done
    const [question, setQuestion] = useState("");
    const [asked, setAsked] = useState("");
    const [steps, setSteps] = useState([]);
    const [cotOpen, setCotOpen] = useState(true);
    const [typed, setTyped] = useState("");
    const [past, setPast] = useState([]); // earlier { question, reply } turns
    const [live, setLive] = useState(false); // Gemini is answering, so the chat can go on
    const runRef = useRef(0);
    const inputRef = useRef(null);
    const rootRef = useRef(null);
    const scrollRef = useRef(null);
    const stickRef = useRef(true); // follow new text unless the visitor scrolled up
    const isMobile = useIsMobile();

    const reset = useCallback(() => {
        runRef.current += 1; // cancels any run in flight
        setPhase("idle");
        setQuestion("");
        setAsked("");
        setSteps([]);
        setCotOpen(true);
        setTyped("");
        setPast([]);
        setLive(false);
        stickRef.current = true;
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
            // composedPath still includes the root when the clicked button has already unmounted
            if (rootRef.current && !e.composedPath().includes(rootRef.current)) close();
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("click", onDown);
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("click", onDown);
        };
    }, [open, close, isMobile]);

    useEffect(() => {
        const el = scrollRef.current;
        if (el && stickRef.current) el.scrollTop = el.scrollHeight;
    }, [typed, steps, phase, past]);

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

        const history = live ? [...past, { question: asked, reply: typed }] : [];
        setPast(history);
        setQuestion("");
        setTyped("");
        stickRef.current = true;

        setAsked(text);
        setPhase("thinking");
        setCotOpen(true);
        setSteps([]);

        setStep("question", { status: "active" });
        const answer = await askGemini(text, history);
        if (!alive()) return;
        setStep("question", { status: "done" });

        if (answer) {
            setLive(true);
            setCotOpen(false);
            setPhase("answering");
            for (let c = 1; c <= answer.reply.length; c++) {
                setTyped(answer.reply.slice(0, c));
                await sleep(REPLY_TYPE_MS);
                if (!alive()) return;
            }
            setPhase("done");
            return;
        }

        setLive(false); // the scripted answer ends the conversation
        const networkPromise = lookupNetwork();
        const dev = readDevice();

        // thinking only shows what it is doing; what it found waits for the answer
        const order = STEPS.map((st) => st.id).filter((id) => id !== "question");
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
        if (!text || phase === "thinking" || phase === "answering") return;
        run(text);
    };

    const onScroll = (e) => {
        const el = e.currentTarget;
        stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    };

    const idle = phase === "idle";
    const busy = phase === "thinking" || phase === "answering";

    const input = (props) => (
        <textarea
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) onSubmit(e);
            }}
            enterKeyHint="send"
            maxLength={200}
            {...props}
        />
    );

    const conversation = (
        <div className="flex flex-col gap-5">
            {past.map((turn, i) => (
                <div key={i} className="flex flex-col gap-3">
                    <Question>{turn.question}</Question>
                    <p className="break-words leading-relaxed"><BuddyText>{turn.reply}</BuddyText></p>
                </div>
            ))}
            <div className="flex flex-col gap-3">
                <Question>{asked}</Question>
                <ChainOfThought
                    key={past.length}
                    thinking={phase === "thinking"}
                    pattern="spiral"
                    open={cotOpen}
                    onOpenChange={setCotOpen}
                >
                    {steps.map((s) => (
                        <ThinkingStep key={s.id} {...s} />
                    ))}
                </ChainOfThought>
                {phase !== "thinking" && (
                    <>
                        <p aria-live="polite" className={`break-words leading-relaxed ${live ? "" : "min-h-[3.25em]"}`}>
                            {live ? <BuddyText>{typed}</BuddyText> : typed}
                            {phase === "answering" && <span className="buddy-caret" aria-hidden="true" />}
                        </p>
                        {phase === "done" && !live && (
                            <button type="button" onClick={reset} className="cursor-pointer self-start text-xs font-medium text-(--muted) transition-colors hover:text-(--fg)">
                                Start over
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );

    const followUp = live && (
        <form onSubmit={onSubmit} className="flex items-center gap-3 pt-1">
            {input({
                "aria-label": "Your message",
                placeholder: "Ask anything",
                rows: 1,
                className: "min-w-0 flex-1 resize-none bg-transparent text-base sm:text-xs text-(--fg) outline-none [scrollbar-width:none] placeholder:text-(--muted)",
            })}
            <button
                type="submit"
                disabled={busy || !question.trim()}
                className="h-6 pointer-coarse:h-8 pointer-coarse:px-4 shrink-0 cursor-pointer rounded-full bg-(--fg) px-2.5 text-xs font-medium text-(--bg) transition-opacity disabled:cursor-default disabled:opacity-30"
            >
                Ask
            </button>
        </form>
    );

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
                    <div ref={scrollRef} onScroll={onScroll} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-8 pb-6 text-sm">
                        {/* my-auto centers it, yet long chats still scroll from their top */}
                        {idle ? (
                            <form onSubmit={onSubmit} className="my-auto flex flex-col">
                                <label htmlFor="buddy-question-mobile" className="text-xl font-medium leading-tight">
                                    ask or tell me anything
                                </label>
                                {input({
                                    id: "buddy-question-mobile",
                                    rows: 3,
                                    className: "mt-3 w-full resize-none bg-transparent text-base text-(--fg) caret-(--fg) outline-none",
                                })}
                                <button
                                    type="submit"
                                    disabled={!question.trim()}
                                    className="mt-3 h-8 self-end cursor-pointer rounded-full bg-(--fg) px-4 text-xs font-medium text-(--bg) transition-opacity disabled:opacity-0"
                                >
                                    Ask
                                </button>
                            </form>
                        ) : (
                            <div className="my-auto">{conversation}</div>
                        )}
                    </div>
                    {followUp && <div className="px-8 pb-6">{followUp}</div>}
                </div>,
                document.body,
            )}
            {open && !isMobile && (
                <div className="buddy-thought mb-1 sm:mr-6 flex flex-col items-end">
                    <div
                        role="dialog"
                        aria-label="Ask the buddy"
                        className="buddy-bubble flex max-h-[calc(100dvh-10rem)] w-[min(400px,calc(100vw-2rem))] flex-col gap-3 rounded-2xl bg-(--bg) p-4 text-(--fg)"
                    >
                        <div className="flex items-center justify-between">
                            {idle && <span className="text-xs font-medium">Ask or tell me anything</span>}
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Close"
                                className="-mr-1 ml-auto flex size-6 pointer-coarse:size-8 cursor-pointer items-center justify-center rounded-full text-(--muted) transition-colors hover:bg-(--line) hover:text-(--fg)"
                            >
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </div>

                        {idle ? (
                            <form onSubmit={onSubmit} className="flex flex-col">
                                {input({
                                    id: "buddy-question",
                                    "aria-label": "Your question",
                                    placeholder: "What's on your mind?",
                                    rows: 2,
                                    className: "mt-1 w-full resize-none bg-transparent text-base sm:text-xs text-(--fg) outline-none placeholder:text-(--muted)",
                                })}
                                <button
                                    type="submit"
                                    disabled={!question.trim()}
                                    className="mt-2 h-6 pointer-coarse:h-8 pointer-coarse:px-4 cursor-pointer self-end rounded-full bg-(--fg) px-2.5 text-xs font-medium text-(--bg) transition-opacity disabled:cursor-default disabled:opacity-30"
                                >
                                    Ask
                                </button>
                            </form>
                        ) : (
                            <div ref={scrollRef} onScroll={onScroll} className="min-h-0 overflow-y-auto text-xs [scrollbar-width:none]">
                                {conversation}
                            </div>
                        )}
                        {followUp}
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
