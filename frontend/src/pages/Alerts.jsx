import { useState } from "react";

import { Link } from "react-router-dom";

import { medicineApi } from "../api/axios";

import {
    useLoad, State, Empty, Badge
} from "../components/UI";

import { displayDate } from "../utils";

function BatchTable({ batches, expired = false }) {

    if (!batches.length) {

        return (
            <Empty>
                {expired
                    ? "No expired batches."
                    : "No batches approaching expiry."}
            </Empty>
        );
    }

    return (

        <div className="table-wrap">

            <table>

                <thead>
                    <tr>
                        <th>Medicine</th>
                        <th>Batch</th>
                        <th>Quantity</th>
                        <th>Expiry date</th>
                    </tr>
                </thead>

                <tbody>

                    {[...batches]
                        .sort((a, b) =>
                            a.expiryDate.localeCompare(b.expiryDate)
                        )
                        .map(b => (

                            <tr key={b.id}>

                                <td>{b.medicineName}</td>
                                <td>{b.batchNumber}</td>
                                <td>{b.quantity}</td>

                                <td>
                                    <Badge kind={expired ? "danger" : "warning"}>
                                        {displayDate(b.expiryDate)}
                                    </Badge>
                                </td>

                            </tr>
                        ))}

                </tbody>

            </table>

        </div>
    );
}

export default function Alerts() {

    const [days, setDays] = useState(30);

    const { data, loading, error, reload } = useLoad(
        async () => {

            const [low, expiring, expired] =
                await Promise.all([
                    medicineApi.low(),
                    medicineApi.expiring(days),
                    medicineApi.expired()
                ]);

            return { low, expiring, expired };

        },
        [days]
    );

    return (
        <>

            <div className="page-heading">

                <div>
                    <h1>Stock & expiry alerts</h1>
                    <p>Monitor inventory shortages and expiry dates.</p>
                </div>

                <Link className="button" to="/medicines">
                    Manage inventory
                </Link>

            </div>

            <div className="filter-line">

                <label htmlFor="expiryDays">Expiry window</label>

                <select
                    id="expiryDays"
                    value={days}
                    onChange={e => setDays(Number(e.target.value))}
                >
                    <option value={7}>Next 7 days</option>
                    <option value={14}>Next 14 days</option>
                    <option value={30}>Next 30 days</option>
                    <option value={60}>Next 60 days</option>
                    <option value={90}>Next 90 days</option>
                </select>

            </div>

            <State
                loading={loading}
                error={error}
                onRetry={reload}
            >

                {data && (

                    <div className="stack">

                        <section className="panel">

                            <div className="section-head">
                                <h2>Low stock</h2>

                                <Badge kind="warning">
                                    {data.low.length}
                                </Badge>
                            </div>

                            {!data.low.length ? (

                                <Empty>No low-stock medicines.</Empty>

                            ) : (

                                <div className="table-wrap">

                                    <table>

                                        <thead>
                                            <tr>
                                                <th>Medicine</th>
                                                <th>Sellable stock</th>
                                                <th>Threshold</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {data.low.map(m => (

                                                <tr key={m.id}>

                                                    <td>{m.name}</td>

                                                    <td>
                                                        <Badge kind="warning">
                                                            {m.totalAvailableStock}
                                                        </Badge>
                                                    </td>

                                                    <td>{m.lowStockThreshold}</td>

                                                </tr>
                                            ))}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </section>

                        <section className="panel">

                            <div className="section-head">

                                <h2>Expiring within {days} days</h2>

                                <Badge kind="warning">
                                    {data.expiring.length}
                                </Badge>

                            </div>

                            <BatchTable batches={data.expiring} />

                        </section>

                        <section className="panel">

                            <div className="section-head">

                                <h2>Expired batches</h2>

                                <Badge kind="danger">
                                    {data.expired.length}
                                </Badge>

                            </div>

                            <BatchTable
                                batches={data.expired}
                                expired
                            />

                        </section>

                    </div>
                )}

            </State>

        </>
    );
}