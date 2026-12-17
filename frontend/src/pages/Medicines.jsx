import { useState } from "react";

import {
    Plus,
    Search,
    Pencil,
    ChevronDown,
    ChevronRight
} from "lucide-react";

import {
    medicineApi, errorMessage
} from "../api/axios";

import {
    useLoad,
    State,
    Empty,
    Modal,
    Notice,
    StockBadge,
    BatchBadge
} from "../components/UI";

import { money, displayDate } from "../utils";

const blankMedicine = {
    name: "",
    manufacturer: "",
    category: "",
    lowStockThreshold: 10
};

const blankBatch = {
    batchNumber: "",
    quantity: 0,
    price: "",
    expiryDate: ""
};

export default function Medicines() {

    const { data, loading, error, reload } =
        useLoad(medicineApi.all);

    const [query, setQuery] = useState("");
    const [expanded, setExpanded] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [form, setForm] = useState({});
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [formError, setFormError] = useState("");

    function openMedicine(m = null) {

        setDialog({
            type: "medicine",
            id: m?.id
        });

        setForm(
            m
                ? {
                    name: m.name,
                    manufacturer: m.manufacturer || "",
                    category: m.category || "",
                    lowStockThreshold: m.lowStockThreshold
                }
                : blankMedicine
        );

        setFormError("");
    }

    function openBatch(m, b = null) {

        setDialog({
            type: "batch",
            medicineId: m.id,
            medicineName: m.name,
            id: b?.id
        });

        setForm(
            b
                ? {
                    batchNumber: b.batchNumber,
                    quantity: b.quantity,
                    price: b.price,
                    expiryDate: b.expiryDate
                }
                : blankBatch
        );

        setFormError("");
    }

    const update = (key, value) =>
        setForm(f => ({ ...f, [key]: value }));

    async function save(e) {

        e.preventDefault();

        if (busy) return;

        setBusy(true);
        setFormError("");
        setFeedback("");

        try {

            if (dialog.type === "medicine") {

                const m = await medicineApi.save(
                    dialog.id,
                    {
                        ...form,
                        name: form.name.trim(),
                        lowStockThreshold:
                            Number(form.lowStockThreshold)
                    }
                );

                setExpanded(m.id);

                setFeedback(
                    dialog.id
                        ? "Medicine updated."
                        : "Medicine added. Add a batch to make stock available."
                );

            } else {

                await medicineApi.saveBatch(
                    dialog.medicineId,
                    dialog.id,
                    {
                        ...form,
                        batchNumber: form.batchNumber.trim(),
                        quantity: Number(form.quantity),
                        price: Number(form.price)
                    }
                );

                setExpanded(dialog.medicineId);

                setFeedback(
                    dialog.id ? "Batch updated." : "Batch added."
                );
            }

            setDialog(null);
            reload();

        } catch (err) {

            setFormError(errorMessage(err));

        } finally {

            setBusy(false);
        }
    }

    const medicines = (data || []).filter(m =>

        [m.name, m.manufacturer, m.category].some(v =>
            (v || "")
                .toLowerCase()
                .includes(query.toLowerCase())
        )
    );

    return (
        <>

            <div className="page-heading">

                <div>
                    <h1>Medicines & batches</h1>

                    <p>
                        Manage medicine records, stock and expiry dates.
                    </p>
                </div>

                <button onClick={() => openMedicine()}>
                    <Plus size={18} />
                    Add medicine
                </button>

            </div>

            <Notice type="success">{feedback}</Notice>

            <section className="panel">

                <div className="section-head">

                    <div className="search">

                        <Search size={18} />

                        <input
                            aria-label="Search medicines"
                            placeholder="Search medicines"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />

                    </div>

                    <span className="muted">
                        {medicines.length} medicines
                    </span>

                </div>

                <State
                    loading={loading}
                    error={error}
                    onRetry={reload}
                >

                    {!medicines.length ? (

                        <Empty>
                            {query
                                ? "No matching medicines."
                                : "Add your first medicine to get started."}
                        </Empty>

                    ) : (

                        <div className="medicine-list">

                            {medicines.map(m => (

                                <article
                                    className="inventory-row"
                                    key={m.id}
                                >

                                    <div className="inventory-summary">

                                        <button
                                            className="icon-button"
                                            aria-label="Toggle batches"
                                            onClick={() =>
                                                setExpanded(
                                                    expanded === m.id
                                                        ? null
                                                        : m.id
                                                )
                                            }
                                        >
                                            {expanded === m.id
                                                ? <ChevronDown />
                                                : <ChevronRight />}
                                        </button>

                                        <div className="medicine-name">

                                            <strong>{m.name}</strong>

                                            <small>
                                                {[m.manufacturer, m.category]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </small>

                                        </div>

                                        <div className="stock-number">

                                            <strong>
                                                {m.totalAvailableStock}
                                            </strong>

                                            <small>sellable units</small>

                                        </div>

                                        <StockBadge medicine={m} />

                                        <div className="row-actions">

                                            <button
                                                className="secondary compact"
                                                onClick={() => openMedicine(m)}
                                            >
                                                <Pencil size={15} />
                                                Edit
                                            </button>

                                            <button
                                                className="secondary compact"
                                                onClick={() => openBatch(m)}
                                            >
                                                <Plus size={15} />
                                                Batch
                                            </button>

                                        </div>

                                    </div>

                                    {expanded === m.id && (

                                        <div className="batch-section">

                                            <h3>
                                                Batches · Low-stock threshold:
                                                {" "}{m.lowStockThreshold}
                                            </h3>

                                            {!m.batches?.length ? (

                                                <Empty>No batches yet.</Empty>

                                            ) : (

                                                <div className="table-wrap">

                                                    <table>

                                                        <thead>
                                                            <tr>
                                                                <th>Batch</th>
                                                                <th>Quantity</th>
                                                                <th>Unit price</th>
                                                                <th>Expiry</th>
                                                                <th>Status</th>
                                                                <th>Action</th>
                                                            </tr>
                                                        </thead>

                                                        <tbody>

                                                            {m.batches.map(b => (

                                                                <tr key={b.id}>

                                                                    <td>
                                                                        {b.batchNumber}
                                                                    </td>

                                                                    <td>
                                                                        {b.quantity}
                                                                    </td>

                                                                    <td>
                                                                        {money(b.price)}
                                                                    </td>

                                                                    <td>
                                                                        {displayDate(
                                                                            b.expiryDate
                                                                        )}
                                                                    </td>

                                                                    <td>
                                                                        <BatchBadge
                                                                            batch={b}
                                                                        />
                                                                    </td>

                                                                    <td>
                                                                        <button
                                                                            className="secondary compact"
                                                                            onClick={() =>
                                                                                openBatch(m, b)
                                                                            }
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                    </td>

                                                                </tr>
                                                            ))}

                                                        </tbody>

                                                    </table>

                                                </div>
                                            )}

                                        </div>
                                    )}

                                </article>
                            ))}

                        </div>
                    )}

                </State>

            </section>

            {dialog && (

                <Modal
                    title={
                        dialog.type === "medicine"
                            ? dialog.id
                                ? "Edit medicine"
                                : "Add medicine"
                            : (dialog.id ? "Edit batch" : "Add batch")
                                + " · " + dialog.medicineName
                    }
                    onClose={() => setDialog(null)}
                    busy={busy}
                >

                    <Notice>{formError}</Notice>

                    <form className="form-stack" onSubmit={save}>

                        {dialog.type === "medicine" ? (

                            <>
                                <label>
                                    Medicine name

                                    <input
                                        autoFocus
                                        required
                                        maxLength={255}
                                        value={form.name}
                                        onChange={e =>
                                            update("name", e.target.value)
                                        }
                                    />
                                </label>

                                <label>
                                    Manufacturer

                                    <input
                                        maxLength={255}
                                        value={form.manufacturer}
                                        onChange={e =>
                                            update(
                                                "manufacturer",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                                <label>
                                    Category

                                    <input
                                        maxLength={255}
                                        value={form.category}
                                        onChange={e =>
                                            update("category", e.target.value)
                                        }
                                    />
                                </label>

                                <label>
                                    Low-stock threshold

                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        max="2147483647"
                                        step="1"
                                        value={form.lowStockThreshold}
                                        onChange={e =>
                                            update(
                                                "lowStockThreshold",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                            </>

                        ) : (

                            <>

                                <label>
                                    Batch number

                                    <input
                                        autoFocus
                                        required
                                        maxLength={255}
                                        value={form.batchNumber}
                                        onChange={e =>
                                            update(
                                                "batchNumber",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                                <div className="form-grid">

                                    <label>
                                        Quantity

                                        <input
                                            required
                                            type="number"
                                            min="0"
                                            max="2147483647"
                                            step="1"
                                            value={form.quantity}
                                            onChange={e =>
                                                update(
                                                    "quantity",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </label>

                                    <label>
                                        Unit price (₹)

                                        <input
                                            required
                                            type="number"
                                            min="0.01"
                                            max="99999999.99"
                                            step="0.01"
                                            value={form.price}
                                            onChange={e =>
                                                update(
                                                    "price",
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </label>

                                </div>

                                <label>
                                    Expiry date

                                    <input
                                        required
                                        type="date"
                                        value={form.expiryDate}
                                        onChange={e =>
                                            update(
                                                "expiryDate",
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                                {dialog.id && (

                                    <p className="muted">
                                        Quantity replaces the current stock.
                                        Verify the latest quantity before saving.
                                    </p>

                                )}

                            </>
                        )}

                        <div className="modal-actions">

                            <button
                                className="secondary"
                                type="button"
                                disabled={busy}
                                onClick={() => setDialog(null)}
                            >
                                Cancel
                            </button>

                            <button type="submit" disabled={busy}>
                                {busy ? "Saving..." : "Save"}
                            </button>

                        </div>

                    </form>

                </Modal>
            )}

        </>
    );
}