import resumeUrl from "../assets/docs/resume.pdf?url";
import ProjectArrow from "./Projects/ProjectArrow";
import { Tooltip } from "cloudui-react";

function Contact() {
    return (
        <div id="contact" className="mt-12 mb-12">
            <div className="max-w-2xl mx-auto px-8">
                <h2><span className="font-bold text-sm">Contact</span></h2>
                <div className="px-2 py-2 mt-4">
                    <div className="flex flex-row py-2 justify-between items-center">
                        <span className="text-sm font-semibold text-(--muted)">Email</span>
                        <Tooltip content="Send an email" placement="right">
                            <a
                                className="no-underline text-sm font-semibold"
                                href="mailto:thristandave12@gmail.com"
                            >
                                thristandave12@gmail.com
                            </a>
                        </Tooltip>
                    </div>
                    <div className="flex flex-row py-2 justify-between items-center">
                        <span className="text-sm font-semibold text-(--muted)">GitHub</span>
                        <Tooltip content="Open GitHub profile" placement="right">
                            <a
                                className="no-underline text-sm font-semibold"
                                href="https://github.com/3stannn"
                                target="_blank"
                                rel="noopener"
                            >
                                @3stannn
                            </a>
                        </Tooltip>
                    </div>
                    <div className="flex flex-row py-2 justify-between items-center">
                        <span className="text-sm font-semibold text-(--muted)">X</span>
                        <Tooltip content="Open X profile" placement="right">
                            <a
                                className="no-underline text-sm font-semibold"
                                href="https://x.com/kodekzz"
                                target="_blank"
                                rel="noopener"
                            >
                                @kodekzz
                            </a>
                        </Tooltip>
                    </div>
                    <div className="flex flex-row py-2 justify-between items-center">
                        <span className="text-sm font-semibold text-(--muted)">Linkedin</span>
                        <Tooltip content="Open LinkedIn profile" placement="right">
                            <a
                                className="no-underline text-sm font-semibold"
                                href="https://www.linkedin.com/in/thristandavebumagat/"
                                target="_blank"
                                rel="noopener"
                            >
                                in/thristandavebumagat
                            </a>
                        </Tooltip>
                    </div>
                    <div className="flex flex-row py-2 justify-between items-center mt-4">
                        <span className="text-sm font-semibold text-(--muted)">Resume</span>
                        <Tooltip content="View resume (PDF)" placement="right">
                            <a
                                className="text-sm font-semibold no-underline flex flex-row items-center gap-1"
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener"
                                aria-label="View resume (opens in a new tab)"
                            >
                                View <ProjectArrow direction="external" />
                            </a>
                        </Tooltip>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default Contact;
