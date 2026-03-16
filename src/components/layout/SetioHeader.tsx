import Link from "next/link";

type NavItem = "explore" | "dashboard" | "community" | "login" | "settings";

interface SetioHeaderProps {
  active?: NavItem | null;
  showDashboard?: boolean;
  showLogin?: boolean;
  blurred?: boolean;
}

const linkBase =
  "text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--text-main)] md:text-[11px]";

function navLinkClass(active: boolean, faded = false) {
  return `${linkBase}${active ? " border-b-2 border-[var(--text-main)] pb-1" : ""}${faded ? " opacity-50" : ""}`;
}

export default function SetioHeader({
  active = null,
  showDashboard = true,
  showLogin = false,
  blurred = false,
}: SetioHeaderProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-100 flex items-center justify-between border-b border-(--line-light) px-4 py-4 md:px-12 md:py-6 ${blurred ? "bg-[rgba(245,245,245,0.8)] backdrop-blur-[10px]" : "bg-(--bg-color)"}`}
    >
      <div className="text-lg font-medium tracking-[-0.02em] [font-family:var(--font-space-grotesk)] md:text-2xl">
        <Link href="/">PEDAL®PLANNER</Link>
      </div>

      <nav className="flex gap-3 md:gap-8">
        {showDashboard && (
          <Link
            href="/dashboard"
            className={navLinkClass(active === "dashboard")}
          >
            {active === "community" ? "Home" : "Dashboard"}
          </Link>
        )}

        <Link href="/explore" className={navLinkClass(active === "explore")}>
          Explore
        </Link>

        <Link
          href="/community"
          className={navLinkClass(active === "community")}
        >
          Community
        </Link>

        {active == "community" ? (
          <Link href="/auth/login" className={navLinkClass(false)}>
            Login
          </Link>
        ) : (
          <Link
            href="/settings"
            className={navLinkClass(active === "settings")}
          >
            Settings
          </Link>
        )}

        {showLogin && (
          <Link
            href="/auth/login"
            className={navLinkClass(active === "login", true)}
          >
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}
