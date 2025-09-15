import { createEffect, createMemo, For, Show, type Component } from "solid-js";
import { useNavigate, A } from "@solidjs/router";
import { useUser } from "@/store/user";
import { useApp } from "@/store/app";
import Sidebar from "@/components/Sidebar";
import { useQuery } from "@tanstack/solid-query";
import { getJson } from "@/api/http";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import { Pie } from "solid-chartjs";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    type ChartData,
    type ChartOptions,
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const Analyze: Component = () => {
    const navigate = useNavigate();
    const [user] = useUser();
    const [app, appActions] = useApp();
    const { t } = useI18n();

    createEffect(() => {
        if (!user.isAuthenticated) navigate("/login", { replace: true });
    });

    const isPremium = () => Boolean(user.currentUser?.is_premium);

    const catTotals = useQuery(() => ({
        queryKey: ["stats-categories"],
        queryFn: () =>
            getJson<{
                data?: { category_id?: number | null; total_cents?: number }[];
            }>("/api/v1/statistics/categories"),
        enabled: isPremium,
    }));

    const trends = useQuery(() => ({
        queryKey: ["stats-trends"],
        queryFn: () =>
            getJson<{ data?: { period?: string; total_cents?: number }[] }>(
                "/api/v1/statistics/trends"
            ),
        enabled: isPremium,
    }));

    const categoriesQuery = useQuery(() => ({
        queryKey: ["categories"],
        queryFn: () =>
            getJson<{ data?: { id?: number; name?: string }[] }>(
                "/api/v1/categories"
            ),
        enabled: () => isPremium() && app.categories.length === 0,
    }));

    createEffect(() => {
        const list = categoriesQuery.data?.data;
        if (list && list.length > 0) appActions.setCategories(list as any);
    });

    const categoryNameById = createMemo(() => {
        const map = new Map<number, string>();
        for (const c of app.categories ?? []) {
            if (typeof c.id === "number") map.set(c.id, c.name ?? "");
        }
        return map;
    });

    const pieData = createMemo<ChartData<"pie">>(() => {
        const rawRows = catTotals.data?.data ?? [];
        const rows = rawRows.filter((r) => Math.abs(r.total_cents ?? 0) > 0);
        const labels = rows.map((r) => {
            if (r.category_id != null) {
                const name = categoryNameById().get(r.category_id);
                return typeof name === "string" && name.length > 0
                    ? name
                    : `#${r.category_id}`;
            }
            return t("analyze.uncategorized");
        });
        const data = rows.map((r) => Math.abs(r.total_cents ?? 0) / 100);
        const palette = [
            "#3b82f6",
            "#10b981",
            "#f59e0b",
            "#ef4444",
            "#8b5cf6",
            "#06b6d4",
            "#f97316",
            "#84cc16",
        ];
        const backgroundColor = labels.map(
            (_, i) => palette[i % palette.length]
        );
        return {
            labels,
            datasets: [
                {
                    data,
                    backgroundColor,
                    borderWidth: 0,
                },
            ],
        };
    });

    const pieOptions = createMemo<ChartOptions<"pie">>(() => ({
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                callbacks: {
                    label: (ctx) => {
                        const label = ctx.label || "";
                        const value = ctx.parsed as number;
                        return `${label}: ${value.toLocaleString(undefined, {
                            style: "currency",
                            currency: "EUR",
                        })}`;
                    },
                },
            },
        },
    }));

    const polar = (angle: number, r: number) =>
        [Math.cos(angle) * r, Math.sin(angle) * r] as const;

    const arcPath = (start: number, end: number, r: number) => {
        if (end - start >= 2 * Math.PI) end = start + 2 * Math.PI - 0.001;
        const [x0, y0] = polar(start, r);
        const [x1, y1] = polar(end, r);
        const large = end - start > Math.PI ? 1 : 0;
        return `M 0 0 L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
    };

    const colors = [
        "#3b82f6",
        "#10b981",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#06b6d4",
        "#f97316",
        "#84cc16",
    ];

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6 space-y-6">
                <div class="flex items-center justify-between">
                    <h1 class="text-2xl font-semibold">{t("analyze.title")}</h1>
                </div>

                <Show when={isPremium()} fallback={<Upsell />}>
                    <section class="rounded-xl bg-muted/60 p-4">
                        <h2 class="text-lg font-medium mb-3">
                            {t("analyze.byCategory")}
                        </h2>
                        <div class="grid md:grid-cols-[320px,1fr] gap-6 items-center">
                            <div class="flex items-center justify-center">
                                <div class="w-64 h-64">
                                    <Pie
                                        data={pieData()}
                                        options={pieOptions()}
                                    />
                                </div>
                            </div>
                            <div class="overflow-x-auto">
                                <table class="w-full text-sm">
                                    <thead class="text-muted-foreground text-left">
                                        <tr>
                                            <th class="py-2 pr-3">
                                                {t("common.table.category")}
                                            </th>
                                            <th class="py-2 pr-3 text-right">
                                                {t("common.table.total")}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <For each={catTotals.data?.data ?? []}>
                                            {(row, idx) => (
                                                <tr>
                                                    <td class="py-2 pr-3 flex items-center gap-2">
                                                        <span
                                                            class="inline-block h-3 w-3 rounded-sm"
                                                            style={{
                                                                "background-color":
                                                                    colors[
                                                                        idx() %
                                                                            colors.length
                                                                    ],
                                                            }}
                                                        />
                                                        {row.category_id != null
                                                            ? categoryNameById().get(
                                                                  row.category_id
                                                              ) ||
                                                              String(
                                                                  row.category_id
                                                              )
                                                            : t(
                                                                  "analyze.uncategorized"
                                                              )}
                                                    </td>
                                                    <td class="py-2 pl-3 text-right">
                                                        {typeof row.total_cents ===
                                                        "number"
                                                            ? (
                                                                  row.total_cents /
                                                                  100
                                                              ).toLocaleString(
                                                                  undefined,
                                                                  {
                                                                      style: "currency",
                                                                      currency:
                                                                          "EUR",
                                                                  }
                                                              )
                                                            : "-"}
                                                    </td>
                                                </tr>
                                            )}
                                        </For>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    <section class="rounded-xl bg-muted/60 p-4 space-y-3">
                        <h2 class="text-lg font-medium">
                            {t("analyze.monthlyTrends")}
                        </h2>
                        <div class="overflow-x-auto">
                            <table class="w-full text-sm">
                                <thead class="text-muted-foreground text-left">
                                    <tr>
                                        <th class="py-2 pr-3">
                                            {t("common.table.period")}
                                        </th>
                                        <th class="py-2 pr-3 text-right">
                                            {t("common.table.total")}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <For
                                        each={(trends.data?.data ?? [])
                                            .slice()
                                            .reverse()}
                                    >
                                        {(row) => (
                                            <tr>
                                                <td class="py-2 pr-3">
                                                    {row.period}
                                                </td>
                                                <td class="py-2 pl-3 text-right">
                                                    {typeof row.total_cents ===
                                                    "number"
                                                        ? (
                                                              row.total_cents /
                                                              100
                                                          ).toLocaleString(
                                                              undefined,
                                                              {
                                                                  style: "currency",
                                                                  currency:
                                                                      "EUR",
                                                              }
                                                          )
                                                        : "-"}
                                                </td>
                                            </tr>
                                        )}
                                    </For>
                                </tbody>
                            </table>
                        </div>
                    </section>
                </Show>
            </main>
        </div>
    );
};

const Upsell: Component = () => {
    const { t } = useI18n();
    return (
        <section class="rounded-xl bg-muted/60 p-6 space-y-3">
            <h2 class="text-lg font-medium">{t("analyze.premiumRequired")}</h2>
            <p class="text-sm text-muted-foreground">
                {t("analyze.premiumUpsell")}
            </p>
            <div>
                <Button as={A} href="/profile">
                    {t("billing.goProfile")}
                </Button>
            </div>
        </section>
    );
};

export default Analyze;
