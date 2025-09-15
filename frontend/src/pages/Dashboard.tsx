import { createEffect, type Component } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { useUser } from "@/store/user";
import { useI18n } from "@/i18n/provider";
import Sidebar from "@/components/Sidebar";
import { useQuery } from "@tanstack/solid-query";
import { getJson } from "@/api/http";
import type { components } from "@/api/client";

const Dashboard: Component = () => {
    const navigate = useNavigate();
    const [user, userActions] = useUser();
    const { logout } = userActions;
    const { t } = useI18n();

    createEffect(() => {
        if (user.isLoading) return;
        if (!user.isAuthenticated) navigate("/login", { replace: true });
    });

    async function onLogout() {
        await logout();
        navigate("/login", { replace: true });
    }

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6">
                <h1 class="text-2xl font-semibold">
                    {t("dashboard.hello", {
                        name: user.currentUser?.name ?? "",
                    })}
                </h1>
                <p class="text-muted-foreground mt-1">
                    {t("dashboard.subtitle")}
                </p>
                <Overview />
                <button class="sr-only" onClick={onLogout} />
            </main>
        </div>
    );
};

const Overview: Component = () => {
    const totals = useQuery(() => ({
        queryKey: ["overview-totals"],
        queryFn: () =>
            getJson<{
                data?: {
                    net_cents?: number;
                    income_cents?: number;
                    expense_cents?: number;
                };
            }>("/api/v1/statistics/overview"),
    }));

    const recent = useQuery<
        components["schemas"]["TransactionListEnvelope"],
        Error
    >(() => ({
        queryKey: ["recent-transactions"],
        queryFn: () =>
            getJson<components["schemas"]["TransactionListEnvelope"]>(
                "/api/v1/transactions?sort=-date&per_page=5"
            ),
    }));

    const formatAmount = (cents?: number) =>
        typeof cents === "number"
            ? (cents / 100).toLocaleString(undefined, {
                  style: "currency",
                  currency: "EUR",
              })
            : "-";

    const { t } = useI18n();

    return (
        <div class="mt-6 grid gap-4">
            <div class="grid md:grid-cols-3 gap-4">
                <div class="rounded-xl bg-accent/20 p-4">
                    <div class="text-sm text-muted-foreground">
                        {t("overview.net")}
                    </div>
                    <div class="text-2xl font-semibold">
                        {formatAmount(totals.data?.data?.net_cents)}
                    </div>
                </div>
                <div class="rounded-xl bg-accent/20 p-4">
                    <div class="text-sm text-muted-foreground">
                        {t("overview.income")}
                    </div>
                    <div class="text-2xl font-semibold">
                        {formatAmount(totals.data?.data?.income_cents)}
                    </div>
                </div>
                <div class="rounded-xl bg-accent/20 p-4">
                    <div class="text-sm text-muted-foreground">
                        {t("overview.expenses")}
                    </div>
                    <div class="text-2xl font-semibold">
                        {formatAmount(totals.data?.data?.expense_cents)}
                    </div>
                </div>
            </div>

            <div class="rounded-xl bg-muted/60 p-4">
                <div class="text-lg font-medium mb-3">
                    {t("overview.recent")}
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-sm">
                        <thead class="text-muted-foreground text-left">
                            <tr>
                                <th class="py-2 pr-3">
                                    {t("common.table.date")}
                                </th>
                                <th class="py-2 pr-3">
                                    {t("common.table.description")}
                                </th>
                                <th class="py-2 pr-3 text-right">
                                    {t("common.table.amount")}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {(recent.data?.data ?? [])
                                .slice()
                                .sort((a, b) =>
                                    String(b.date).localeCompare(String(a.date))
                                )
                                .map((t) => (
                                    <tr>
                                        <td class="py-2 pr-3">{t.date}</td>
                                        <td class="py-2 pr-3">
                                            {t.description}
                                        </td>
                                        <td class="py-2 pl-3 text-right">
                                            <span
                                                class={
                                                    Number(t.amount ?? 0) < 0
                                                        ? "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold bg-destructive text-destructive-foreground"
                                                        : "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold bg-primary text-primary-foreground"
                                                }
                                            >
                                                {t.amount ?? ""}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
