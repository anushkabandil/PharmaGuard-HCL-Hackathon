import { useState } from "react";

import {
    ShoppingCart,
    Plus,
    Minus,
    Trash2,
    Search,
    ReceiptText
} from "lucide-react";

import {
    medicineApi,
    salesApi,
    errorMessage
} from "../api/axios";

import {
    useLoad, State, Empty, Notice
} from "../components/UI";

import {
    allocation, money, displayDate
} from "../utils";

export default function Sales() {

    const { data, loading, error, reload } =
        useLoad(medicineApi.all);

    const [query, setQuery] = useState("");
    const [cart, setCart] = useState({});
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState("");
    const [receipt, setReceipt] = useState(null);

    const catalogue = data || [];

    const entries = Object.entries(cart)

        .map(([id, quantity]) => ({
            medicine: catalogue.find(m => m.id === Number(id)),
            medicineId: Number(id),
            quantity
        }))

        .filter(x => x.medicine);

    const invalid = entries.some(x =>
        x.quantity > x.medicine.totalAvailableStock ||
        allocation(x.medicine, x.quantity).remaining > 0
    ) || entries.length !== Object.keys(cart).length;

    const estimate = entries.reduce(
        (sum, item) =>
            sum + allocation(item.medicine, item.quantity).total,
        0
    );

    function change(medicine, delta) {

        setCart(old => {

            const next = { ...old };

            const qty = Math.max(
                0,
                Math.min(
                    medicine.totalAvailableStock,
                    (old[medicine.id] || 0) + delta
                )
            );

            if (qty) {
                next[medicine.id] = qty;
            } else {
                delete next[medicine.id];
            }

            return next;
        });
    }

    function remove(id) {

        setCart(old => {

            const next = { ...old };

            delete next[id];

            return next;
        });
    }

    async function complete() {

        if (busy || invalid || !entries.length) return;

        setBusy(true);
        setFailure("");
        setReceipt(null);

        try {

            const transaction = await salesApi.create(

                entries.map(({ medicineId, quantity }) => ({
                    medicineId,
                    quantity
                }))
            );

            setReceipt(transaction);
            setCart({});
            reload();

        } catch (err) {

            setFailure(errorMessage(err));
            reload();

        } finally {

            setBusy(false);
        }
    }

    const available = catalogue.filter(m =>
        m.name.toLowerCase().includes(query.toLowerCase()) &&
        m.totalAvailableStock > 0
    );

    return (
        <>

            <div className="page-heading">

                <div>

                    <h1>Sales</h1>

                    <p>
                        Create a sale using available non-expired batches.
                    </p>

                </div>

            </div>

            <Notice>{failure}</Notice>

            {receipt && (

                <section className="panel receipt">

                    <div className="section-head">

                        <h2>
                            <ReceiptText size={20} />
                            Sale #{receipt.saleId} completed
                        </h2>

                        <button
                            className="secondary compact"
                            onClick={() => setReceipt(null)}
                        >
                            Dismiss
                        </button>

                    </div>

                    <p>
                        {displayDate(receipt.saleDate)} · Actual total:
                        {" "}
                        <strong>{money(receipt.totalAmount)}</strong>
                    </p>

                    <div className="table-wrap">

                        <table>

                            <thead>
                                <tr>
                                    <th>Medicine</th>
                                    <th>Batch</th>
                                    <th>Quantity</th>
                                    <th>Unit price</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>

                            <tbody>

                                {receipt.items.map((item, i) => (

                                    <tr key={i}>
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

                </section>
            )}

            <div className="sales-grid">

                <section className="panel">

                    <div className="section-head">
                        <h2>Available medicines</h2>
                    </div>

                    <div className="search">

                        <Search size={18} />

                        <input
                            aria-label="Search medicine"
                            placeholder="Search medicines"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />

                    </div>

                    <State
                        loading={loading}
                        error={error}
                        onRetry={reload}
                    >

                        {!available.length ? (

                            <Empty>
                                No available medicines match your search.
                            </Empty>

                        ) : (

                            <div className="catalogue">

                                {available.map(m => (

                                    <div key={m.id} className="product">

                                        <div>

                                            <strong>{m.name}</strong>

                                            <small>
                                                {m.totalAvailableStock}
                                                {" "}units available
                                            </small>

                                            <small>
                                                {m.category || "Medicine"}
                                            </small>

                                        </div>

                                        <button
                                            className="secondary compact"
                                            disabled={
                                                busy ||
                                                (cart[m.id] || 0)
                                                >= m.totalAvailableStock
                                            }
                                            onClick={() => change(m, 1)}
                                        >
                                            <Plus size={17} />
                                            Add
                                        </button>

                                    </div>
                                ))}

                            </div>
                        )}

                    </State>

                </section>

                <section className="panel">

                    <div className="section-head">

                        <h2>
                            <ShoppingCart size={20} />
                            Sale cart
                        </h2>

                        <span className="muted">
                            {entries.length} items
                        </span>

                    </div>

                    {entries.length === 0 ? (

                        <Empty>Add medicines from the list.</Empty>

                    ) : (

                        entries.map(({ medicine: m, quantity }) => (

                            <div className="cart-item" key={m.id}>

                                <div>

                                    <strong>{m.name}</strong>

                                    <small>
                                        {money(
                                            allocation(m, quantity).total
                                        )} estimated
                                    </small>

                                </div>

                                <div className="quantity">

                                    <button
                                        aria-label={"Decrease " + m.name}
                                        className="icon-button"
                                        disabled={busy}
                                        onClick={() => change(m, -1)}
                                    >
                                        <Minus size={15} />
                                    </button>

                                    <strong>{quantity}</strong>

                                    <button
                                        aria-label={"Increase " + m.name}
                                        disabled={
                                            busy ||
                                            quantity >= m.totalAvailableStock
                                        }
                                        className="icon-button"
                                        onClick={() => change(m, 1)}
                                    >
                                        <Plus size={15} />
                                    </button>

                                    <button
                                        aria-label={"Remove " + m.name}
                                        disabled={busy}
                                        className="icon-button"
                                        onClick={() => remove(m.id)}
                                    >
                                        <Trash2 size={15} />
                                    </button>

                                </div>

                            </div>
                        ))
                    )}

                    {invalid && (
                        <Notice>
                            Stock has changed. Adjust your cart.
                        </Notice>
                    )}

                    <div className="cart-total">

                        <span>Estimated total</span>

                        <strong>{money(estimate)}</strong>

                    </div>

                    <p className="muted">
                        Final price and stock availability are verified
                        by the backend.
                    </p>

                    <button
                        className="full-width"
                        disabled={
                            busy ||
                            loading ||
                            !!error ||
                            invalid ||
                            !entries.length
                        }
                        onClick={complete}
                    >
                        {busy ? "Processing..." : "Complete sale"}
                    </button>

                </section>

            </div>

        </>
    );
}