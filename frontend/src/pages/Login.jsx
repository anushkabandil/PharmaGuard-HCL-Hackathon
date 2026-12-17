import { useState } from "react";

import {
    Pill,
    LockKeyhole,
    UserRound,
    ArrowRight
} from "lucide-react";

import api, { errorMessage } from "../api/axios";
import { Notice } from "../components/UI";

export default function Login({ onLogin, sessionMessage }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function login(event) {

        event.preventDefault();

        if (busy) return;

        setBusy(true);
        setError("");

        try {

            const { data } = await api.post("/auth/login", {
                username: username.trim(),
                password
            });

            onLogin(data);

        } catch (err) {

            setError(errorMessage(err));

        } finally {

            setBusy(false);
        }
    }

    return (
        <main className="login-shell">

            <section className="login-intro">

                <div className="brand">
                    <span className="brand-icon">
                        <Pill size={28} />
                    </span>
                    PharmaGuard
                </div>

                <div>
                    <h1>Manage your pharmacy with confidence.</h1>

                    <p>
                        Keep track of medicines, batches, expiry
                        alerts and daily sales from one dashboard.
                    </p>
                </div>

                <div className="login-footer">
                    Pharmacy inventory management
                </div>

            </section>

            <section className="login-panel">

                <div className="login-card">

                    <span className="brand-icon">
                        <Pill size={26} />
                    </span>

                    <h2>Administrator login</h2>

                    <p className="muted">
                        Sign in to manage your inventory.
                    </p>

                    <Notice>{error || sessionMessage}</Notice>

                    <form onSubmit={login} className="form-stack">

                        <label>
                            Username

                            <div className="input-icon">

                                <UserRound size={18} />

                                <input
                                    autoComplete="username"
                                    placeholder="Enter username"
                                    required
                                    value={username}
                                    onChange={e =>
                                        setUsername(e.target.value)
                                    }
                                />
                            </div>
                        </label>

                        <label>
                            Password

                            <div className="input-icon">

                                <LockKeyhole size={18} />

                                <input
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Enter password"
                                    required
                                    value={password}
                                    onChange={e =>
                                        setPassword(e.target.value)
                                    }
                                />
                            </div>
                        </label>

                        <button type="submit" disabled={busy}>
                            {busy ? "Signing in..." : "Sign in"}
                            <ArrowRight size={16} />
                        </button>

                    </form>

                </div>

            </section>

        </main>
    );
}