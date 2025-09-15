import type { components } from "@/api/client";

export type JsonHeaders = {
    "Content-Type": "application/json";
};

function withCredentials(headers: Record<string, string>) {
    return headers;
}

let csrfReady = false;
async function ensureCsrfCookie(): Promise<void> {
    if (csrfReady) return;
    await fetch("/sanctum/csrf-cookie", { credentials: "include" }).catch(
        () => {}
    );
    csrfReady = true;
}

function getCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const pattern = new RegExp(
        "(?:^|; )" +
            name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") +
            "=([^;]*)"
    );
    const exec = pattern.exec(document.cookie);
    return exec ? decodeURIComponent(exec[1]) : null;
}

function authHeaders(
    base: Record<string, string> = {}
): Record<string, string> {
    const headers: Record<string, string> = { ...base };
    const token =
        typeof localStorage !== "undefined"
            ? localStorage.getItem("auth_token")
            : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    const xsrf = getCookie("XSRF-TOKEN");
    if (xsrf) headers["X-XSRF-TOKEN"] = xsrf;
    return headers;
}

export async function postJson<TBody extends object, TResp>(
    url: string,
    body: TBody
): Promise<TResp> {
    await ensureCsrfCookie();
    const res = await fetch(url, {
        method: "POST",
        headers: authHeaders(
            withCredentials({
                "Content-Type": "application/json",
            } as JsonHeaders)
        ),
        body: JSON.stringify(body),
        credentials: "include",
    });
    if (!res.ok) {
        const err = (await res
            .json()
            .catch(() => ({}))) as components["schemas"]["Error"];
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }
    return (await res.json()) as TResp;
}

export async function patchJson<TBody extends object, TResp>(
    url: string,
    body: TBody
): Promise<TResp> {
    await ensureCsrfCookie();
    const res = await fetch(url, {
        method: "PATCH",
        headers: authHeaders(
            withCredentials({
                "Content-Type": "application/json",
            } as JsonHeaders)
        ),
        body: JSON.stringify(body),
        credentials: "include",
    });
    if (!res.ok) {
        const err = (await res
            .json()
            .catch(() => ({}))) as components["schemas"]["Error"];
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }
    return (await res.json()) as TResp;
}

export async function deleteJson(url: string): Promise<void> {
    await ensureCsrfCookie();
    const res = await fetch(url, {
        method: "DELETE",
        headers: authHeaders(withCredentials({})),
        credentials: "include",
    });
    if (!res.ok) {
        const err = (await res
            .json()
            .catch(() => ({}))) as components["schemas"]["Error"];
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }
}

export async function getJson<TResp>(url: string): Promise<TResp> {
    const res = await fetch(url, {
        headers: authHeaders(withCredentials({})),
        credentials: "include",
    });
    if (!res.ok) {
        const err = (await res
            .json()
            .catch(() => ({}))) as components["schemas"]["Error"];
        throw new Error(err.detail ?? `HTTP ${res.status}`);
    }
    return (await res.json()) as TResp;
}
