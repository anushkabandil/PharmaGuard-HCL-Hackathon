import { useEffect, useState } from "react";

import {
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import api, { errorMessage } from "./api/axios";

import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Medicines from "./pages/Medicines";
import Sales from "./pages/Sales";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";

import { Notice } from "./components/UI";

import "./App.css";

export default function App() {

    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        api.get("/auth/me")

            .then(({ data }) => {

                if (active) setAdmin(data);
            })

            .catch(err => {

                if (active && err.response?.status !== 401) {
                    setError(errorMessage(err));
                }
            })

            .finally(() => {

                if (active) setLoading(false);
            });

        const expired = () => {

            setAdmin(null);

            setError(
                "Your session has expired. Please sign in again."
            );
        };

        window.addEventListener(
            "pharmacy:session-expired",
            expired
        );

        return () => {

            active = false;

            window.removeEventListener(
                "pharmacy:session-expired",
                expired
            );
        };

    }, []);

    async function logout() {

        setLoggingOut(true);
        setError("");

        try {

            await api.post("/auth/logout");

            setAdmin(null);

        } catch (err) {

            if (err.response?.status === 401) {
                setAdmin(null);
            } else {
                setError(errorMessage(err));
            }

        } finally {

            setLoggingOut(false);
        }
    }

    if (loading) {

        return (
            <main className="loading-screen">
                Loading PharmaGuard...
            </main>
        );
    }

    if (!admin) {

        return (
            <Login
                sessionMessage={error}
                onLogin={data => {
                    setAdmin(data);
                    setError("");
                }}
            />
        );
    }

    return (
        <>

            {error && (
                <div className="global-notice">
                    <Notice>{error}</Notice>
                </div>
            )}

            <Routes>

                <Route element={

                    <Layout
                        admin={admin}
                        onLogout={logout}
                        loggingOut={loggingOut}
                    />

                }>

                    <Route index element={<Dashboard />} />

                    <Route
                        path="medicines"
                        element={<Medicines />}
                    />

                    <Route
                        path="sales"
                        element={<Sales />}
                    />

                    <Route
                        path="alerts"
                        element={<Alerts />}
                    />

                    <Route
                        path="reports"
                        element={<Reports />}
                    />

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Route>

            </Routes>

        </>
    );
}