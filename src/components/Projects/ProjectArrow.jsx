import { CloudGlyph, glyph } from "cloudui-react";

const arrow = glyph("M5 12h14", "m12 5 7 7-7 7");

const rotations = {
    left: "rotate-180",
    external: "-rotate-45",
};

export default function ProjectArrow({ direction = "right" }) {
    return <CloudGlyph icon={arrow} size={14} className={rotations[direction]} />;
}
