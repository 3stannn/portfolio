import { useEffect, useRef, useState } from "react";
import { CloudGlyph, cloudIcons, playSquish, Tooltip } from "cloudui-react";
import tallyTicket from "../assets/projects/tally/tallysuggestion.mp4";
import tallyLicense from "../assets/projects/tally/tally-license-ticket.mp4";
import tallyTicketPoster from "../assets/projects/tally/tallysuggestion-poster.webp";
import tallyLicensePoster from "../assets/projects/tally/tally-license-ticket-poster.webp";
import cloudUiReceiptPrinter from "../assets/projects/cloud-ui/receipt-printer.mp4";
import cloudUiReceiptPrinterPoster from "../assets/projects/cloud-ui/receipt-printer-poster.webp";

function DesignPreview({ title, src, poster, aspect }) {
    const inlineVideoRef = useRef(null);
    const dialogRef = useRef(null);
    const dialogVideoRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);
    const [isMuted, setIsMuted] = useState(true);

    // Only download and play the inline video while it's on (or near) the screen.
    useEffect(() => {
        const video = inlineVideoRef.current;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (dialogRef.current?.open) return;
                if (entry.isIntersecting) video.play().catch(() => {});
                else video.pause();
            },
            { rootMargin: "200px 0px" },
        );
        observer.observe(video);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isHovered) return;

        function dismissOnEscape(event) {
            if (event.key === "Escape") setIsHovered(false);
        }

        window.addEventListener("keydown", dismissOnEscape);
        return () => window.removeEventListener("keydown", dismissOnEscape);
    }, [isHovered]);

    function toggleSound(event) {
        const video = inlineVideoRef.current;
        video.muted = !video.muted;
        setIsMuted(video.muted);
        playSquish(video.muted ? undefined : { bend: -3, pitch: -2 }, event.currentTarget);

        if (!video.muted && video.paused) video.play().catch(() => {});
    }

    function openPreview() {
        const inlineVideo = inlineVideoRef.current;
        const dialogVideo = dialogVideoRef.current;

        setIsHovered(false);
        dialogRef.current.showModal();
        inlineVideo.pause();
        dialogVideo.currentTime = inlineVideo.currentTime;
        dialogVideo.play().catch(() => {});
    }

    function resumeInlineVideo() {
        const inlineVideo = inlineVideoRef.current;
        const dialogVideo = dialogVideoRef.current;

        dialogVideo.pause();
        inlineVideo.currentTime = dialogVideo.currentTime;
        inlineVideo.play().catch(() => {});
    }

    return (
        <div className="w-80 min-w-0 max-w-full" style={{ "--preview-ratio": aspect }}>
            <button
                type="button"
                className="design-preview-trigger my-4 block w-full cursor-zoom-in rounded-4xl"
                aria-label={`Enlarge ${title}`}
                aria-haspopup="dialog"
                data-hovered={isHovered}
                onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setIsHovered(true);
                }}
                onPointerLeave={() => setIsHovered(false)}
                onClick={openPreview}
            >
                <video
                    ref={inlineVideoRef}
                    className="design-preview-inline size-full rounded-4xl"
                    src={src}
                    poster={poster}
                    preload="none"
                    loop
                    muted={isMuted}
                    playsInline
                    aria-hidden="true"
                />
            </button>
            <div className="flex items-center justify-between gap-2 px-2">
                <span className="text-xs text-(--muted) font-semibold">{title}</span>
                <Tooltip content={isMuted ? `Unmute ${title}` : `Mute ${title}`} placement="bottom">
                    <button
                        type="button"
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-(--line)"
                        onClick={toggleSound}
                        aria-label={isMuted ? `Unmute ${title}` : `Mute ${title}`}
                    >
                        <CloudGlyph icon={cloudIcons.volume} on={isMuted} size={16} />
                    </button>
                </Tooltip>
            </div>
            <dialog
                ref={dialogRef}
                className="design-preview-dialog"
                aria-label={title}
                onClose={resumeInlineVideo}
                onClick={(event) => {
                    if (event.target === event.currentTarget) event.currentTarget.close();
                }}
            >
                <video
                    ref={dialogVideoRef}
                    className="design-preview-expanded block rounded-4xl"
                    src={src}
                    poster={poster}
                    preload="none"
                    loop
                    muted={isMuted}
                    playsInline
                />
                <button
                    type="button"
                    className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-full bg-(--bg) text-(--fg)"
                    aria-label="Close preview"
                    onClick={(event) => {
                        playSquish({ bend: -3, pitch: -2 }, event.currentTarget);
                        dialogRef.current.close();
                    }}
                >
                    <CloudGlyph icon={cloudIcons.menu} on size={16} />
                </button>
            </dialog>
        </div>
    );
}

export default function InteractiveDesigns() {
    return (
        <section aria-labelledby="interactive-designs-title" className="mt-24 flex flex-col items-center">
            <h2 id="interactive-designs-title" className="text-sm font-bold">Interactive Designs</h2>
            <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
                <DesignPreview title="CloudUI Receipt Printer" src={cloudUiReceiptPrinter} poster={cloudUiReceiptPrinterPoster} aspect={1} />
                <DesignPreview title="Suggestion Ticket from Tally" src={tallyTicket} poster={tallyTicketPoster} aspect={1} />
            </div>
        </section>
    );
}
