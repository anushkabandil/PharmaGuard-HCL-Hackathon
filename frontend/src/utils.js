export const money = value =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(Number(value ?? 0));

export const localDate = () => {

    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
};

export const displayDate = value =>
    value
        ? new Date(
            value.length === 10
                ? value + "T00:00:00"
                : value
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        })
        : "—";

export function allocation(medicine, quantity) {

    let remaining = Number(quantity);
    let total = 0;

    const lines = [];

    const sorted = [...(medicine.batches || [])]

        .filter(batch =>
            !batch.expired &&
            batch.expiryDate >= localDate() &&
            batch.quantity > 0
        )

        .sort((a, b) =>
            a.expiryDate.localeCompare(b.expiryDate)
            || a.id - b.id
        );

    for (const batch of sorted) {

        if (remaining <= 0) {
            break;
        }

        const qty = Math.min(remaining, batch.quantity);

        const amount =
            Math.round(Number(batch.price) * 100) * qty;

        total += amount;

        lines.push({
            batchNumber: batch.batchNumber,
            quantity: qty,
            unitPrice: batch.price,
            subtotal: amount / 100
        });

        remaining -= qty;
    }

    return {
        total: total / 100,
        remaining,
        lines
    };
}