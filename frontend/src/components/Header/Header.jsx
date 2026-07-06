import "./Header.css";

const navLinks = [
    { href: "/", label: "Home" },
    { href: "/register", label: "Register" },
    { href: "/about", label: "About" },
    { href: "/testing", label: "Testing" },
];

export default function Header() {
    const currentPath =
        typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}${window.location.hash}`
            : "/";

    return (
        <header
            className="header"
            style={{
                "--header-text-color": "#ffff",
                "--nav-hover-color": "#870000",
            }}
        >
            <div className="header__inner">
                <div>
                    <a href="/" className="ft_transcendence">
                        ft_transcendence
                    </a>
                    <p className="mt-1 text-xs text-slate-500">
                        {" "}
                        {/* it'll be remove later */}
                        Current route:{" "}
                        <span className="font-mono text-slate-700">
                            {currentPath}
                        </span>
                    </p>
                </div>

                <nav className="header__nav">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className={`navLink ${
                                currentPath === link.href
                                    ? "navLink--active"
                                    : ""
                            }`}
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>
            </div>
        </header>
    );
}
