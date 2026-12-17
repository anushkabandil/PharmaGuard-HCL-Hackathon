import { useEffect, useState } from "react";

import {
    AlertCircle,
    Inbox,
    LoaderCircle,
    X
} from "lucide-react";

import { errorMessage } from "../api/axios";

export function useLoad(fetcher, deps = []) {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [revision, setRevision] = useState(0);

    useEffect(() => {

        let active = true;

        setLoading(true);
        setError("");

        Promise.resolve()
            .then(fetcher)
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active) setError(errorMessage(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, [...deps, revision]);

    return {
        data,
        loading,
        error,
        reload: () => setRevision(n => n + 1)
    };
}

export function Notice({ children, type = "error" }) {

    return children ? (
        <div role="alert" className={"notice " + type}>
            <AlertCircle size={17} />
            <span>{children}</span>
        </div>
    ) : null;
}

export function State({
    loading, error, onRetry, children
}) {

    if (loading) {
        return (
            <div className="empty">
                <LoaderCircle size={24} className="spin" />
                Loading...
            </div>
        );
    }

    if (error) {
        return (
            <div className="empty">
                <Notice>{error}</Notice>
                <button className="secondary" onClick={onRetry}>
                    Retry
                </button>
            </div>
        );
    }

    return children;
}

export function Empty({
    children = "Nothing to display yet."
}) {

    return (
        <div className="empty">
            <Inbox size={28} />
            <p>{children}</p>
        </div>
    );
}

export function Modal({
    title, onClose, busy, children
}) {

    useEffect(() => {

        function onKey(e) {
            if (e.key === "Escape" && !busy) {
                onClose();
            }
        }

        document.addEventListener("keydown", onKey);

        return () =>
            document.removeEventListener("keydown", onKey);

    }, [onClose, busy]);

    return (
        <div
            className="modal-backdrop"
            onClick={() => !busy && onClose()}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="modal"
                onClick={e => e.stopPropagation()}
            >
                <div className="modal-head">

                    <h2>{title}</h2>

                    <button
                        aria-label="Close dialog"
                        className="icon-button"
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>

                </div>

                {children}

            </section>
        </div>
    );
}

export function Badge({ children, kind = "normal" }) {

    return (
        <span className={"badge " + kind}>
            {children}
        </span>
    );
}

export function StockBadge({ medicine }) {

    const low =
        medicine.totalAvailableStock <=
        medicine.lowStockThreshold;

    return (
        <Badge kind={low ? "warning" : "good"}>
            {low ? "Low stock" : "In stock"}
        </Badge>
    );
}

export function BatchBadge({ batch }) {

    return (
        <Badge
            kind={
                batch.expired
                    ? "danger"
                    : batch.quantity === 0
                        ? "normal"
                        : "good"
            }
        >
            {batch.expired
                ? "Expired"
                : batch.quantity === 0
                    ? "Empty"
                    : "Available"}
        </Badge>
    );
}