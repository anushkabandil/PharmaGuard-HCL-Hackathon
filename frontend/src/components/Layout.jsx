import { NavLink, Outlet } from "react-router-dom";

import {
    LayoutDashboard,
    Pill,
    Package,
    ShoppingCart,
    Bell,
    ChartNoAxesCombined,
    LogOut,
    Menu,
    X
} from "lucide-react";

import { useState } from "react";

const links = [
    ["/", "Overview", LayoutDashboard],
    ["/medicines", "Medicines & batches", Package],
    ["/sales", "Sales", ShoppingCart],
    ["/alerts", "Stock & expiry alerts", Bell],
    ["/reports", "Daily reports", ChartNoAxesCombined]
];

export default function Layout({
    admin, onLogout, loggingOut
}) {

    const [open, setOpen] = useState(false);

    return (
        <div className="app-shell">

            {open && (
                <button
                    className="mobile-overlay"
                    aria-label="Close menu"
                    onClick={() => setOpen(false)}
                />
            )}

            <aside className={"sidebar " + (open ? "open" : "")}>

                <div className="brand">

                    <span className="brand-icon">
                        <Pill size={23} />
                    </span>

                    <span>
                        PharmaGuard
                        <small>Inventory management</small>
                    </span>

                </div>

                <nav aria-label="Main navigation">

                    {links.map(([to, label, Icon]) => (

                        <NavLink
                            key={to}
                            end={to === "/"}
                            to={to}
                            onClick={() => setOpen(false)}
                        >
                            <Icon size={19} />
                            {label}
                        </NavLink>
                    ))}

                </nav>

                <div className="sidebar-bottom">

                    <div className="account">

                        <div className="avatar">
                            {admin.username.slice(0, 1).toUpperCase()}
                        </div>

                        <div>
                            <strong>{admin.username}</strong>
                            <small>Administrator</small>
                        </div>

                    </div>

                    <button
                        className="secondary logout"
                        disabled={loggingOut}
                        onClick={onLogout}
                    >
                        <LogOut size={17} />

                        {loggingOut ? "Signing out..." : "Logout"}
                    </button>

                </div>

            </aside>

            <div className="workspace">

                <header className="topbar">

                    <button
                        className="icon-button menu-button"
                        aria-label="Toggle menu"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>

                    <span>Pharmacy workspace</span>

                    <span className="top-account">
                        <span className="status-dot" />
                        Signed in as {admin.username}
                    </span>

                </header>

                <main className="main-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}