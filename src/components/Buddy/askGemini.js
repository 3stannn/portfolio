// said when a follow-up fails but Gemini still has quota, so the chat can carry on
const HICCUP = "that one didn't go through. give it a second and ask me again.";

/**
 * Gemini's `{ reply }`, or null when the scripted answer should play instead.
 * `history` is the earlier `{ question, reply }` turns. Once a chat is going,
 * only a used-up quota gives null; a busy or slow Gemini gives a short "try again".
 */
export async function askGemini(question, history = []) {
    const failed = history.length ? { reply: HICCUP } : null;
    try {
        const res = await fetch("/api/buddy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                question,
                history: history.filter((turn) => turn.reply !== HICCUP).slice(-6),
            }),
            signal: AbortSignal.timeout(14000),
        });
        const data = await res.json();
        if (data?.error === "drained") return null;
        return res.ok && data?.reply ? { reply: data.reply } : failed;
    } catch {
        return failed;
    }
}
