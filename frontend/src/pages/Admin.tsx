import type { Component } from "solid-js";
import { For, Show, createEffect } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { useUser } from "@/store/user";
import { useQuery } from "@tanstack/solid-query";
import { getJson } from "@/api/http";
import type { components } from "@/api/client";
import Sidebar from "@/components/Sidebar";
import { useI18n } from "@/i18n/provider";

type AdminUserList = components["schemas"]["AdminUserListEnvelope"];

const AdminPage: Component = () => {
    const navigate = useNavigate();
    const [user] = useUser();
    const { t } = useI18n();

    const isAdmin = () => user.currentUser?.role === "admin";

    createEffect(() => {
        if (user.isLoading) return;
        if (!user.isAuthenticated) navigate("/login", { replace: true });
        if (user.isAuthenticated && !isAdmin())
            navigate("/dashboard", { replace: true });
    });

    const usersQuery = useQuery<AdminUserList, Error>(() => ({
        queryKey: ["admin", "users"],
        queryFn: () => getJson<AdminUserList>("/api/v1/admin/users"),
        enabled: isAdmin,
    }));

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6 space-y-4">
                <h1 class="text-2xl font-semibold">{t("admin.title")}</h1>
                <p class="text-muted-foreground">{t("admin.subtitle")}</p>

                <Show when={usersQuery.isLoading}>
                    <div class="text-sm text-muted-foreground">
                        {t("admin.loading")}
                    </div>
                </Show>
                <Show when={usersQuery.error}>
                    <div class="text-sm text-destructive">
                        {usersQuery.error?.message}
                    </div>
                </Show>

                <Show when={usersQuery.data}>
                    <div class="overflow-x-auto rounded-xl bg-muted/60 p-4">
                        <table class="w-full text-sm">
                            <thead class="text-muted-foreground text-left">
                                <tr>
                                    <th class="py-2 pr-3">
                                        {t("admin.table.name")}
                                    </th>
                                    <th class="py-2 pr-3">
                                        {t("admin.table.email")}
                                    </th>
                                    <th class="py-2 pr-3">
                                        {t("admin.table.role")}
                                    </th>
                                    <th class="py-2 pr-3">
                                        {t("admin.table.premium")}
                                    </th>
                                    <th class="py-2 pr-3 text-right">
                                        {t("admin.table.accounts")}
                                    </th>
                                    <th class="py-2 pr-3 text-right">
                                        {t("admin.table.budgets")}
                                    </th>
                                    <th class="py-2 pl-3 text-right">
                                        {t("admin.table.transactions")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <For each={usersQuery.data?.data ?? []}>
                                    {(u) => (
                                        <tr>
                                            <td class="py-2 pr-3">{u.name}</td>
                                            <td class="py-2 pr-3">{u.email}</td>
                                            <td class="py-2 pr-3">{u.role}</td>
                                            <td class="py-2 pr-3">
                                                {u.is_premium
                                                    ? t("admin.yes")
                                                    : t("admin.no")}
                                            </td>
                                            <td class="py-2 pr-3 text-right">
                                                {u.accounts_count ?? 0}
                                            </td>
                                            <td class="py-2 pr-3 text-right">
                                                {u.budgets_count ?? 0}
                                            </td>
                                            <td class="py-2 pl-3 text-right">
                                                {u.transactions_count ?? 0}
                                            </td>
                                        </tr>
                                    )}
                                </For>
                            </tbody>
                        </table>
                    </div>
                </Show>
            </main>
        </div>
    );
};

export default AdminPage;

