import type { components } from "@/api/client";
import { createProvider } from "@ur-wesley/solid-helper";
import { postJson, getJson } from "@/api/http";

export type UserState = {
    currentUser: components["schemas"]["User"] | null;
    isAuthenticated: boolean;
    isLoading: boolean;
};

type UserActions = {
    setUser: (user: components["schemas"]["User"]) => void;
    clear: () => void;
    login: (email: string, password: string) => Promise<void>;
    register: (
        name: string,
        email: string,
        password: string,
        password_confirmation: string
    ) => Promise<void>;
    logout: () => Promise<void>;
    fetchMe: () => Promise<void>;
};

export const { Provider: UserProvider, useStore: useUser } = createProvider<
    UserState,
    UserActions
>(
    {
        currentUser: null,
        isAuthenticated: false,
        isLoading: true,
    },
    (state, set) => ({
        setUser(user) {
            set("currentUser", user);
            set("isAuthenticated", true);
        },
        clear() {
            set({
                currentUser: null,
                isAuthenticated: false,
                isLoading: false,
            });
            localStorage.removeItem("auth_token");
        },
        async login(email, password) {
            set("isLoading", true);
            const data = await postJson<
                { email: string; password: string },
                components["schemas"]["AuthLoginEnvelope"]
            >("/api/v1/auth/login", { email, password });
            const token = data.data?.token;
            if (token) localStorage.setItem("auth_token", token);
            const me = await getJson<components["schemas"]["UserEnvelope"]>(
                "/api/v1/users/me"
            );
            if (me.data) {
                set("currentUser", me.data);
                set("isAuthenticated", true);
            }
            set("isLoading", false);
        },
        async register(name, email, password, password_confirmation) {
            set("isLoading", true);
            const data = await postJson<
                {
                    name: string;
                    email: string;
                    password: string;
                    password_confirmation: string;
                },
                components["schemas"]["AuthRegisterEnvelope"]
            >("/api/v1/auth/register", {
                name,
                email,
                password,
                password_confirmation,
            });
            const token = data.data?.token;
            if (token) localStorage.setItem("auth_token", token);
            const me = await getJson<components["schemas"]["UserEnvelope"]>(
                "/api/v1/users/me"
            );
            if (me.data) {
                set("currentUser", me.data);
                set("isAuthenticated", true);
            }
            set("isLoading", false);
        },
        async logout() {
            await postJson<{}, components["schemas"]["OkEnvelope"]>(
                "/api/v1/auth/logout",
                {}
            );
            set({
                currentUser: null,
                isAuthenticated: false,
                isLoading: false,
            });
            localStorage.removeItem("auth_token");
            if (typeof document !== "undefined") {
                document.cookie = "XSRF-TOKEN=; Max-Age=0; path=/";
            }
        },
        async fetchMe() {
            set("isLoading", true);
            try {
                const me = await getJson<components["schemas"]["UserEnvelope"]>(
                    "/api/v1/users/me"
                );
                if (me.data) {
                    set("currentUser", me.data);
                    set("isAuthenticated", true);
                } else {
                    set("currentUser", null);
                    set("isAuthenticated", false);
                }
            } catch (e) {
                set("currentUser", null);
                set("isAuthenticated", false);
            } finally {
                set("isLoading", false);
            }
        },
    })
);
