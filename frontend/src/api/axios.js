import axios from "axios";

const baseURL = (
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8080/api"
).replace(/\/$/, "");

const api = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 20000
});

api.interceptors.request.use(async (config) => {

    const method = config.method?.toUpperCase();

    if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {

        const { data } = await axios.get(
            baseURL + "/auth/csrf",
            {
                withCredentials: true,
                timeout: 20000
            }
        );

        config.headers[data.headerName] = data.token;
    }

    return config;
});

api.interceptors.response.use(
    response => response,
    error => {

        const url = error.config?.url || "";

        if (
            error.response?.status === 401 &&
            !url.startsWith("/auth/")
        ) {
            window.dispatchEvent(
                new Event("pharmacy:session-expired")
            );
        }

        return Promise.reject(error);
    }
);

export function errorMessage(error) {

    const body = error?.response?.data;

    if (body && typeof body === "object") {

        const fields =
            body.errors && Object.values(body.errors).filter(Boolean);

        if (fields?.length) {
            return fields.join(" · ");
        }

        if (body.message && body.message !== "No message available") {
            return body.message;
        }
    }

    if (error?.response?.status === 401) {
        return "Invalid credentials or session expired.";
    }

    if (error?.response?.status === 403) {
        return "Security verification failed. Please retry.";
    }

    if (!error?.response) {
        return "Cannot reach the backend. Check port 8080.";
    }

    return "Request failed. Please retry.";
}

export const medicineApi = {

    all: () =>
        api.get("/medicines").then(r => r.data),

    get: id =>
        api.get("/medicines/" + id).then(r => r.data),

    save: (id, data) =>
        (
            id
                ? api.put("/medicines/" + id, data)
                : api.post("/medicines", data)
        ).then(r => r.data),

    saveBatch: (medicineId, batchId, data) => {

        const path =
            "/medicines/" + medicineId + "/batches";

        return (
            batchId
                ? api.put(path + "/" + batchId, data)
                : api.post(path, data)
        ).then(r => r.data);
    },

    low: () =>
        api.get("/medicines/low-stock").then(r => r.data),

    expiring: days =>
        api.get("/medicines/expiring", {
            params: { days }
        }).then(r => r.data),

    expired: () =>
        api.get("/medicines/expired").then(r => r.data)
};

export const salesApi = {

    create: items =>
        api.post("/sales", { items }).then(r => r.data),

    get: id =>
        api.get("/sales/" + id).then(r => r.data),

    daily: date =>
        api.get("/reports/daily-sales", {
            params: date ? { date } : {}
        }).then(r => r.data)
};

export default api;