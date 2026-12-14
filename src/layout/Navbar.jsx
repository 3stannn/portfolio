import { useEffect, useRef, useState } from "react";
import NavbarBlur from "./NavbarBlur";
import { CloudGlyph, cloudIcons, playSquish, Tooltip } from "cloudui-react";

const links = [
    { label: "About", href: "/#about", tooltip: "About me", placement: "left" },
    { label: "Projects", href: "/#projects", tooltip: "Recent works" },
    { label: "Contact", href: "/#contact", tooltip: "See contact details" },
    { label: "Playground", href: "https://cloudui-ten.vercel.app/", tooltip: "CloudUI", external: true },
];

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuButton = useRef(null);

    useEffect(() => {
        if (!isMenuOpen) return;

        const desktop = window.matchMedia("(min-width: 40rem)");
        const closeOnDesktop = (event) => {
            if (event.matches) setIsMenuOpen(false);
        };

        desktop.addEventListener("change", closeOnDesktop);
        return () => desktop.removeEventListener("change", closeOnDesktop);
    }, [isMenuOpen]);

    const closeMenu = () => setIsMenuOpen(false);

    const dismissMenu = () => {
        closeMenu();
        menuButton.current.focus();
    };

    return (
        <nav
            className="home-navbar fixed inset-x-0 top-0"
            data-menu-open={isMenuOpen}
            aria-label="Main navigation"
            onKeyDown={(event) => {
                if (isMenuOpen && event.key === "Escape") {
                    event.preventDefault();
                    dismissMenu();
                }
            }}
            onBlur={(event) => {
                if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
            }}
        >
            <NavbarBlur />
            <div className="home-nav-backdrop" aria-hidden="true" onClick={dismissMenu} />
            <div className="home-nav-panel relative px-8 py-4 flex flex-row justify-end items-center">
                <button
                    ref={menuButton}
                    type="button"
                    className="home-nav-toggle"
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                    aria-controls="home-nav-links"
                    onClick={(event) => {
                        playSquish(isMenuOpen ? { bend: -3, pitch: -2 } : undefined, event.currentTarget);
                        setIsMenuOpen((open) => !open);
                    }}
                >
                    {isMenuOpen ? "Close" : (
                        <CloudGlyph icon={cloudIcons.menu} size={16} />
                    )}
                </button>
                <div id="home-nav-links" className="home-nav-links flex flex-row gap-8">
                    {links.map((link) => (
                        <Tooltip key={link.href} content={link.tooltip} placement={link.placement ?? "bottom"}>
                            <a
                                href={link.href}
                                className="nav-link font-bold text-xs"
                                {...(link.external && { target: "_blank", rel: "noopener noreferrer" })}
                                onClick={closeMenu}
                            >
                                {link.label}
                            </a>
                        </Tooltip>
                    ))}
                </div>
            </div>
        </nav>
    )
}
export default Navbar
