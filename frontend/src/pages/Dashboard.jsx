import { Link } from "react-router-dom";

import {
    Package,
    Boxes,
    AlertTriangle,
    CalendarClock,
    IndianRupee,
    ArrowUpRight,
    Plus,
    ShoppingCart
} from "lucide-react";

import { medicineApi, salesApi } from "../api/axios";

import {
    useLoad, State, Empty, Badge
} from "../components/UI";

import {
    money, displayDate, localDate
} from "../utils";

export default function Dashboard() {

    const { data, loading, error, reload } = useLoad(async () => {

        const [medicines, low, expiring, report] =
            await Promise.all([
                medicineApi.all(),
                medicineApi.low(),
                medicineApi.expiring(30),
                salesApi.daily(localDate())
            ]);

        return { medicines, low, expiring, report };
    });

    return (
        <>
            <div className="page-heading">

                <div>
                    <h1>Dashboard</h1>
                    <p>{displayDate(localDate())} · Inventory overview</p>
                </div>

                <Link className="button" to="/sales">
                    <ShoppingCart size={17} />
                    New sale
                </Link>

            </div>

            <State
                loading={loading}
                error={error}
                onRetry={reload}
            >
                {data && (
                    <>
                        <div className="stats-grid">

                            {[
                                [
                                    "Medicines",
                                    data.medicines.length,
                                    Package,
                                    "teal"
                                ],
                                [
                                    "Sellable units",
                                    data.medicines.reduce(
                                        (sum, m) =>
                                            sum + m.totalAvailableStock,
                                        0
                                    ),
                                    Boxes,
                                    "teal"
                                ],
                                [
                                    "Low-stock medicines",
                                    data.low.length,
                                    AlertTriangle,
                                    "amber"
                                ],
                                [
                                    "Expiring in 30 days",
                                    data.expiring.length,
                                    CalendarClock,
                                    "amber"
                                ],
                                [
                                    "Today's sales",
                                    money(data.report.totalRevenue),
                                    IndianRupee,
                                    "teal"
                                ]
                            ].map(([label, value, Icon, color]) => (

                                <article className="stat" key={label}>

                                    <span className={"stat-icon " + color}>
                                        <Icon size={20} />
                                    </span>

                                    <p>{label}</p>
                                    <strong>{value}</strong>

                                </article>

                            ))}

                        </div>

                        <div className="split-grid">

                            <section className="panel">

                                <div className="section-head">

                                    <h2>Low stock</h2>

                                    <Link
                                        to="/alerts"
                                        className="text-link"
                                    >
                                        View alerts
                                        <ArrowUpRight size={15} />
                                    </Link>

                                </div>

                                {!data.low.length ? (

                                    <Empty>No low-stock medicines.</Empty>

                                ) : (

                                    <div className="table-wrap">
                                        <table>

                                            <thead>
                                                <tr>
                                                    <th>Medicine</th>
                                                    <th>Stock</th>
                                                    <th>Threshold</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {data.low.slice(0, 6).map(m => (

                                                    <tr key={m.id}>
                                                        <td>{m.name}</td>

                                                        <td>
                                                            <Badge kind="warning">
                                                                {m.totalAvailableStock}
                                                            </Badge>
                                                        </td>

                                                        <td>
                                                            {m.lowStockThreshold}
                                                        </td>

                                                    </tr>
                                                ))}

                                            </tbody>

                                        </table>
                                    </div>
                                )}

                            </section>

                            <section className="panel">

                                <div className="section-head">
                                    <h2>Upcoming expiry</h2>

                                    <Link to="/alerts" className="text-link">
                                        All alerts
                                        <ArrowUpRight size={15} />
                                    </Link>
                                </div>

                                {!data.expiring.length ? (

                                    <Empty>
                                        No batches approaching expiry.
                                    </Empty>

                                ) : (

                                    <div className="table-wrap">

                                        <table>

                                            <thead>
                                                <tr>
                                                    <th>Medicine / batch</th>
                                                    <th>Expires</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {[...data.expiring]
                                                    .sort((a, b) =>
                                                        a.expiryDate.localeCompare(
                                                            b.expiryDate
                                                        )
                                                    )
                                                    .slice(0, 6)
                                                    .map(b => (

                                                        <tr key={b.id}>

                                                            <td>

                                                                {b.medicineName}

                                                                <small>
                                                                    {b.batchNumber}
                                                                    {" · "}
                                                                    {b.quantity} units
                                                                </small>

                                                            </td>

                                                            <td>
                                                                <Badge kind="warning">
                                                                    {displayDate(
                                                                        b.expiryDate
                                                                    )}
                                                                </Badge>
                                                            </td>

                                                        </tr>
                                                    ))}

                                            </tbody>

                                        </table>

                                    </div>
                                )}

                            </section>

                        </div>

                        <section className="panel quick-actions">

                            <h2>Manage inventory</h2>

                            <Link
                                className="secondary button"
                                to="/medicines"
                            >
                                <Plus size={17} />
                                Add or update medicines
                            </Link>

                            <Link
                                className="secondary button"
                                to="/reports"
                            >
                                View sales reports
                                <ArrowUpRight size={16} />
                            </Link>

                        </section>

                    </>
                )}

            </State>

        </>
    );
}