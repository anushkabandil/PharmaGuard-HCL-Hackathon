import { useState } from "react";

import {
    ReceiptText,
    Package,
    IndianRupee,
    Search
} from "lucide-react";

import {
    salesApi, errorMessage
} from "../api/axios";

import {
    useLoad, State, Notice
} from "../components/UI";

import {
    money, localDate, displayDate
} from "../utils";

export default function Reports() {

    const [date, setDate] = useState(localDate());

    const { data, loading, error, reload } =
        useLoad(() => salesApi.daily(date), [date]);

    const [saleId, setSaleId] = useState("");
    const [receipt, setReceipt] = useState(null);
    const [lookupError, setLookupError] = useState("");
    const [busy, setBusy] = useState(false);

    async function lookup(e) {

        e.preventDefault();

        setBusy(true);
        setLookupError("");
        setReceipt(null);

        try {

            setReceipt(await salesApi.get(saleId));

        } catch (err) {

            setLookupError(errorMessage(err));

        } finally {

            setBusy(false);
        }
    }

    return (
        <>

            <div className="page-heading">

                <div>
                    <h1>Daily sales reports</h1>
                    <p>View sales activity and revenue for a selected date.</p>
                </div>

                <label className="date-filter">

                    Report date

                    <input
                        type="date"
                        required
                        value={date}
                        max={localDate()}
                        onChange={e => {

                            if (e.target.value) {
                                setDate(e.target.value);
                            }

                        }}
                    />

                </label>

            </div>

            <State
                loading={loading}
                error={error}
                onRetry={reload}
            >

                {data && (

                    <div className="stats-grid report-stats">

                        {[
                            [
                                "Total transactions",
                                data.totalTransactions,
                                ReceiptText
                            ],
                            [
                                "Units sold",
                                data.totalQuantitySold,
                                Package
                            ],
                            [
                                "Total revenue",
                                money(data.totalRevenue),
                                IndianRupee
                            ]
                        ].map(([label, value, Icon]) => (

                            <article className="stat" key={label}>

                                <span className="stat-icon teal">
                                    <Icon size={21} />
                                </span>

                                <p>{label}</p>
                                <strong>{value}</strong>
                                <small>{displayDate(data.date)}</small>

                            </article>
                        ))}

                    </div>
                )}

            </State>

            <section className="panel">

                <div className="section-head">
                    <h2>Find a sale receipt</h2>
                </div>

                <form className="lookup-form" onSubmit={lookup}>

                    <label>

                        Sale ID

                        <input
                            required
                            type="number"
                            min="1"
                            step="1"
                            value={saleId}
                            onChange={e => setSaleId(e.target.value)}
                            placeholder="Enter sale ID"
                        />

                    </label>

                    <button disabled={busy}>
                        <Search size={16} />
                        {busy ? "Searching..." : "Find sale"}
                    </button>

                </form>

                <Notice>{lookupError}</Notice>

                {receipt && (

                    <div className="receipt">

                        <div className="section-head">

                            <h3>
                                Sale #{receipt.saleId} ·
                                {" "}{displayDate(receipt.saleDate)}
                            </h3>

                            <strong>
                                {money(receipt.totalAmount)}
                            </strong>

                        </div>

                        <div className="table-wrap">

                            <table>

                                <thead>
                                    <tr>
                                        <th>Medicine</th>
                                        <th>Batch</th>
                                        <th>Qty</th>
                                        <th>Price</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {receipt.items.map((item, index) => (

                                        <tr key={index}>

                                            <td>{item.medicineName}</td>
                                            <td>{item.batchNumber}</td>
                                            <td>{item.quantity}</td>
                                            <td>{money(item.unitPrice)}</td>
                                            <td>{money(item.subtotal)}</td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>

                    </div>
                )}

            </section>

        </>
    );
}