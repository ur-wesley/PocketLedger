import {
    createEffect,
    createMemo,
    createSignal,
    Show,
    type Component,
} from "solid-js";
import { useNavigate, useParams } from "@solidjs/router";
import { useApp } from "@/store/app";
import { useMutation, useQuery } from "@tanstack/solid-query";
import { getJson, postJson, patchJson, deleteJson } from "@/api/http";
import type { components } from "@/api/client";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import Sidebar from "@/components/Sidebar";
import { useI18n } from "@/i18n/provider";
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogClose,
} from "@/components/ui/alert-dialog";
import {
    Combobox,
    ComboboxTrigger,
    ComboboxInput,
    ComboboxContent,
    ComboboxItem,
} from "@/components/ui/combobox";

const AccountPage: Component = () => {
    const params = useParams();
    const navigate = useNavigate();
    const [app, appActions] = useApp();
    const { t } = useI18n();

    const accountId = createMemo(() => Number(params.id));

    const accountsQuery = useQuery<
        components["schemas"]["AccountListEnvelope"],
        Error
    >(() => ({
        queryKey: ["accounts"],
        queryFn: () =>
            getJson<components["schemas"]["AccountListEnvelope"]>(
                "/api/v1/accounts"
            ),
        enabled: () => app.accounts.length === 0,
    }));

    createEffect(() => {
        const list = accountsQuery.data?.data;
        if (list) appActions.setAccounts(list);
    });

    const account = createMemo(() =>
        app.accounts.find((a) => a.id === accountId())
    );

    const [editOpen, setEditOpen] = createSignal(false);
    const [name, setName] = createSignal("");
    const [currency, setCurrency] = createSignal("EUR");

    createEffect(() => {
        const a = account();
        if (a) {
            setName(a.name ?? "");
            setCurrency(a.currency ?? "EUR");
        }
    });

    const updateAccount = useMutation<
        components["schemas"]["AccountEnvelope"],
        Error,
        { id: number; name?: string; currency?: string }
    >(() => ({
        mutationFn: ({ id, ...body }) =>
            patchJson(`/api/v1/accounts/${id}`, body),
        onSuccess: (data) => {
            const updated = data.data;
            if (updated) {
                appActions.setAccounts(
                    app.accounts.map((a) => (a.id === updated.id ? updated : a))
                );
            }
            setEditOpen(false);
        },
    }));

    const deleteAccount = useMutation<
        components["schemas"]["OkEnvelope"],
        Error,
        { id: number }
    >(() => ({
        mutationFn: async ({ id }) => {
            await deleteJson(`/api/v1/accounts/${id}`);
            return {
                data: { ok: true },
            } as components["schemas"]["OkEnvelope"];
        },
        onSuccess: () => {
            appActions.setAccounts(
                app.accounts.filter((a) => a.id !== accountId())
            );
            navigate("/dashboard", { replace: true });
        },
    }));

    const recent = useQuery<
        components["schemas"]["TransactionListEnvelope"],
        Error
    >(() => ({
        queryKey: ["account-transactions", accountId()],
        queryFn: () =>
            getJson<components["schemas"]["TransactionListEnvelope"]>(
                "/api/v1/transactions?sort=-date&per_page=20"
            ),
    }));

    const [txOpen, setTxOpen] = createSignal(false);
    const [amount, setAmount] = createSignal("");
    const [description, setDescription] = createSignal("");
    const [date, setDate] = createSignal<string>(
        new Date().toISOString().slice(0, 10)
    );
    const [budgetId, setBudgetId] = createSignal<string>("");
    const budgetOptions = createMemo(() =>
        (app.budgets ?? []).map((b) => ({
            value: String(b.id ?? ""),
            label: b.title ?? `#${b.id}`,
        }))
    );
    const [categoryName, setCategoryName] = createSignal("");
    const [knownCategories, setKnownCategories] = createSignal<
        components["schemas"]["Category"][]
    >([]);
    const [selectedCategoryId, setSelectedCategoryId] =
        createSignal<string>("");
    const [pendingTx, setPendingTx] = createSignal<{
        amount: number;
        description: string;
        date: string;
        budget_id?: number;
        category_id?: number | null;
        account_id?: number;
    } | null>(null);

    const createCategory = useMutation<
        components["schemas"]["CategoryEnvelope"],
        Error,
        { name: string; description?: string | null }
    >(() => ({
        mutationFn: (body) => postJson("/api/v1/categories", body),
        onSuccess: (data) => {
            const cat = data.data;
            if (cat) {
                setKnownCategories([cat, ...knownCategories()]);
                setSelectedCategoryId(String(cat.id ?? ""));
                setCategoryName(cat.name ?? "");
                const pt = pendingTx();
                if (pt) {
                    createTx.mutate({ ...pt, category_id: cat.id ?? null });
                    setPendingTx(null);
                }
            }
        },
    }));

    const budgetsQuery = useQuery<
        components["schemas"]["BudgetListEnvelope"],
        Error
    >(() => ({
        queryKey: ["budgets"],
        queryFn: () =>
            getJson<components["schemas"]["BudgetListEnvelope"]>(
                "/api/v1/budgets"
            ),
        enabled: () => app.budgets.length === 0,
    }));

    createEffect(() => {
        const list = budgetsQuery.data?.data;
        if (list && list.length > 0) appActions.setBudgets(list);
    });

    createEffect(() => {
        console.log("[Account] budgetOptions", budgetOptions());
    });

    const categoriesQuery = useQuery<
        components["schemas"]["CategoryListEnvelope"],
        Error
    >(() => ({
        queryKey: ["categories"],
        queryFn: () =>
            getJson<components["schemas"]["CategoryListEnvelope"]>(
                "/api/v1/categories"
            ),
        enabled: () =>
            app.categories.length === 0 && knownCategories().length === 0,
    }));

    createEffect(() => {
        const list = categoriesQuery.data?.data;
        if (list && list.length > 0) {
            appActions.setCategories(list);
            setKnownCategories(list);
        }
    });

    createEffect(() => {
        if (knownCategories().length === 0 && app.categories.length > 0) {
            setKnownCategories(app.categories);
        }
    });

    createEffect(() => {
        console.log("[Account] knownCategories", knownCategories());
    });

    const createTx = useMutation<
        components["schemas"]["TransactionEnvelope"],
        Error,
        {
            amount: number;
            description: string;
            date: string;
            budget_id?: number;
            category_id?: number | null;
            account_id?: number;
        }
    >(() => ({
        mutationFn: (body) => postJson("/api/v1/transactions", body),
        onSuccess: () => {
            setTxOpen(false);
            setAmount("");
            setDescription("");
            setBudgetId("");
            setCategoryName("");
            setSelectedCategoryId("");
            recent.refetch();
        },
    }));

    const deleteTx = useMutation<
        components["schemas"]["OkEnvelope"],
        Error,
        { id: number }
    >(() => ({
        mutationFn: async ({ id }) => {
            await deleteJson(`/api/v1/transactions/${id}`);
            return {
                data: { ok: true },
            } as components["schemas"]["OkEnvelope"];
        },
        onSuccess: () => {
            recent.refetch();
        },
    }));

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6 space-y-6">
                <div class="flex items-center justify-between">
                    <div>
                        <h1 class="text-2xl font-semibold">
                            {account()?.name ?? t("account.titleFallback")}
                        </h1>
                        <p class="text-sm text-muted-foreground">
                            {account()?.currency ?? "EUR"}
                        </p>
                    </div>
                    <div class="flex items-center gap-2">
                        <Dialog open={editOpen()} onOpenChange={setEditOpen}>
                            <Button
                                variant="outline"
                                onClick={() => setEditOpen(true)}
                            >
                                {t("common.edit")}
                            </Button>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {t("account.editTitle")}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t("account.editDesc")}
                                    </DialogDescription>
                                </DialogHeader>
                                <form
                                    class="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (!accountId()) return;
                                        updateAccount.mutate({
                                            id: accountId(),
                                            name: name(),
                                            currency: currency() || undefined,
                                        });
                                    }}
                                >
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("common.fields.name")}
                                            </span>
                                            <input
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={name()}
                                                onInput={(e) =>
                                                    setName(
                                                        e.currentTarget.value
                                                    )
                                                }
                                                required
                                            />
                                        </label>
                                    </div>
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("common.fields.currency")}
                                            </span>
                                            <input
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={currency()}
                                                onInput={(e) =>
                                                    setCurrency(
                                                        e.currentTarget.value
                                                    )
                                                }
                                            />
                                        </label>
                                    </div>
                                    {updateAccount.error && (
                                        <p class="text-destructive text-sm">
                                            {updateAccount.error.message}
                                        </p>
                                    )}
                                    <div class="flex justify-end gap-2 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setEditOpen(false)}
                                        >
                                            {t("common.close")}
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={updateAccount.isPending}
                                        >
                                            {updateAccount.isPending
                                                ? t("common.saving")
                                                : t("common.save")}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <AlertDialog>
                            <AlertDialogTrigger>
                                <Button
                                    variant="destructive"
                                    disabled={deleteAccount.isPending}
                                >
                                    {t("account.deleteAccount")}
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        {t("account.deleteAccount")}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {t("account.deleteAccountConfirm")}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <div class="flex justify-end gap-2 pt-2">
                                    <AlertDialogClose>
                                        {t("common.close")}
                                    </AlertDialogClose>
                                    <AlertDialogAction
                                        onClick={() =>
                                            accountId() &&
                                            deleteAccount.mutate({
                                                id: accountId(),
                                            })
                                        }
                                    >
                                        {t("account.deleteAccount")}
                                    </AlertDialogAction>
                                </div>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <section class="rounded-xl bg-muted/60 p-4 space-y-3">
                    <div class="flex items-center justify-between">
                        <h2 class="text-lg font-medium">
                            {t("account.transactions")}
                        </h2>
                        <Dialog open={txOpen()} onOpenChange={setTxOpen}>
                            <Button onClick={() => setTxOpen(true)}>
                                {t("account.addTxTitle")}
                            </Button>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {t("account.addTxTitle")}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t("account.addTxDesc")}
                                    </DialogDescription>
                                </DialogHeader>
                                <form
                                    class="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const bodyBase = {
                                            amount: Number(amount()),
                                            description: description(),
                                            date: date(),
                                            ...(budgetId()
                                                ? {
                                                      budget_id: Number(
                                                          budgetId()
                                                      ),
                                                  }
                                                : {}),
                                            category_id: selectedCategoryId()
                                                ? Number(selectedCategoryId())
                                                : null,
                                            account_id: accountId(),
                                        } as {
                                            amount: number;
                                            description: string;
                                            date: string;
                                            budget_id?: number;
                                            category_id?: number | null;
                                            account_id?: number;
                                        };

                                        if (
                                            !selectedCategoryId() &&
                                            categoryName().trim().length > 0
                                        ) {
                                            setPendingTx(bodyBase);
                                            createCategory.mutate({
                                                name: categoryName().trim(),
                                            });
                                            return;
                                        }

                                        createTx.mutate(bodyBase);
                                    }}
                                >
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("account.fields.amount")}
                                            </span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={amount()}
                                                onInput={(e) =>
                                                    setAmount(
                                                        e.currentTarget.value
                                                    )
                                                }
                                                required
                                            />
                                        </label>
                                    </div>
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t(
                                                    "account.fields.description"
                                                )}
                                            </span>
                                            <input
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={description()}
                                                onInput={(e) =>
                                                    setDescription(
                                                        e.currentTarget.value
                                                    )
                                                }
                                                placeholder={t(
                                                    "account.fields.description"
                                                )}
                                            />
                                        </label>
                                    </div>
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("account.fields.date")}
                                            </span>
                                            <input
                                                type="date"
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={date()}
                                                onInput={(e) =>
                                                    setDate(
                                                        e.currentTarget.value
                                                    )
                                                }
                                                required
                                            />
                                        </label>
                                    </div>
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t(
                                                    "account.fields.budgetOptional"
                                                )}
                                            </span>
                                            <Combobox<{
                                                value: string;
                                                label: string;
                                            }>
                                                multiple={false}
                                                options={budgetOptions()}
                                                optionValue={(o) => o.value}
                                                optionTextValue={(o) => o.label}
                                                optionLabel={(o) => o.label}
                                                itemComponent={(props) => (
                                                    <ComboboxItem
                                                        item={props.item}
                                                    >
                                                        {
                                                            props.item.rawValue
                                                                .label
                                                        }
                                                    </ComboboxItem>
                                                )}
                                                value={
                                                    budgetOptions().find(
                                                        (o) =>
                                                            o.value ===
                                                            budgetId()
                                                    ) || null
                                                }
                                                onChange={(v) => {
                                                    console.log(
                                                        "[Account] budget onChange",
                                                        v
                                                    );
                                                    setBudgetId(
                                                        typeof v === "string"
                                                            ? v
                                                            : v?.value ?? ""
                                                    );
                                                }}
                                            >
                                                <ComboboxTrigger>
                                                    <ComboboxInput
                                                        placeholder={t(
                                                            "account.fields.budgetOptional"
                                                        )}
                                                    />
                                                </ComboboxTrigger>
                                                <ComboboxContent />
                                            </Combobox>
                                            <Show
                                                when={
                                                    budgetOptions().length === 0
                                                }
                                            >
                                                <p class="text-xs text-muted-foreground mt-1">
                                                    {t("account.noBudgets")}
                                                </p>
                                            </Show>
                                        </label>
                                    </div>
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("account.fields.category")}
                                            </span>
                                            <Combobox<{
                                                value: string;
                                                label: string;
                                            }>
                                                multiple={false}
                                                options={knownCategories().map(
                                                    (c) => ({
                                                        value: String(
                                                            c.id ?? ""
                                                        ),
                                                        label: c.name ?? "",
                                                    })
                                                )}
                                                optionValue={(o) => o.value}
                                                optionTextValue={(o) => o.label}
                                                optionLabel={(o) => o.label}
                                                itemComponent={(props) => (
                                                    <ComboboxItem
                                                        item={props.item}
                                                    >
                                                        {
                                                            props.item.rawValue
                                                                .label
                                                        }
                                                    </ComboboxItem>
                                                )}
                                                value={
                                                    knownCategories()
                                                        .map((c) => ({
                                                            value: String(
                                                                c.id ?? ""
                                                            ),
                                                            label: c.name ?? "",
                                                        }))
                                                        .find(
                                                            (o) =>
                                                                o.value ===
                                                                selectedCategoryId()
                                                        ) || null
                                                }
                                                onChange={(v) => {
                                                    console.log(
                                                        "[Account] category onChange",
                                                        v
                                                    );
                                                    setSelectedCategoryId(
                                                        typeof v === "string"
                                                            ? v
                                                            : v?.value ?? ""
                                                    );
                                                    const found =
                                                        knownCategories().find(
                                                            (c) =>
                                                                String(
                                                                    c.id ?? ""
                                                                ) ===
                                                                String(
                                                                    typeof v ===
                                                                        "string"
                                                                        ? v
                                                                        : v?.value ??
                                                                              ""
                                                                )
                                                        );
                                                    setCategoryName(
                                                        found?.name ?? ""
                                                    );
                                                }}
                                            >
                                                <ComboboxTrigger>
                                                    <ComboboxInput
                                                        placeholder={t(
                                                            "account.fields.categoryPlaceholder"
                                                        )}
                                                        onInput={(e) =>
                                                            setCategoryName(
                                                                e.currentTarget
                                                                    .value
                                                            )
                                                        }
                                                    />
                                                </ComboboxTrigger>
                                                <ComboboxContent />
                                            </Combobox>
                                            <Show
                                                when={
                                                    knownCategories().length ===
                                                    0
                                                }
                                            >
                                                <p class="text-xs text-muted-foreground mt-1">
                                                    {t("account.noCategories")}
                                                </p>
                                            </Show>
                                        </label>
                                    </div>
                                    {createTx.error && (
                                        <p class="text-destructive text-sm">
                                            {createTx.error.message}
                                        </p>
                                    )}
                                    <div class="flex justify-end gap-2 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setTxOpen(false)}
                                        >
                                            {t("common.close")}
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={createTx.isPending}
                                        >
                                            {createTx.isPending
                                                ? t("common.creating")
                                                : t("common.create")}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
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
                                    <th class="py-2 pl-3 text-right"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {(recent.data?.data ?? [])
                                    .slice()
                                    .sort((a, b) =>
                                        String(b.date).localeCompare(
                                            String(a.date)
                                        )
                                    )
                                    .map((tx) => (
                                        <tr>
                                            <td class="py-2 pr-3">{tx.date}</td>
                                            <td class="py-2 pr-3">
                                                {tx.description}
                                            </td>
                                            <td class="py-2 pl-3 text-right">
                                                <span
                                                    class={
                                                        Number(tx.amount ?? 0) <
                                                        0
                                                            ? "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold bg-destructive text-destructive-foreground"
                                                            : "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold bg-primary text-primary-foreground"
                                                    }
                                                >
                                                    {tx.amount ?? ""}
                                                </span>
                                            </td>
                                            <td class="py-2 pl-3 text-right">
                                                <AlertDialog>
                                                    <AlertDialogTrigger>
                                                        <Button
                                                            variant="destructive"
                                                            disabled={
                                                                deleteTx.isPending ||
                                                                !tx.id
                                                            }
                                                            aria-label={t(
                                                                "account.deleteTx"
                                                            )}
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                viewBox="0 0 24 24"
                                                                class="h-4 w-4"
                                                            >
                                                                <path
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    stroke-linecap="round"
                                                                    stroke-linejoin="round"
                                                                    stroke-width="2"
                                                                    d="M3 6h18M9 6v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14"
                                                                />
                                                                <title>
                                                                    Delete
                                                                </title>
                                                            </svg>
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>
                                                                {t(
                                                                    "account.deleteTx"
                                                                )}
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                {t(
                                                                    "account.deleteTxConfirm"
                                                                )}
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <div class="flex justify-end gap-2 pt-2">
                                                            <AlertDialogClose>
                                                                {t(
                                                                    "common.close"
                                                                )}
                                                            </AlertDialogClose>
                                                            <AlertDialogAction
                                                                onClick={() =>
                                                                    tx.id &&
                                                                    deleteTx.mutate(
                                                                        {
                                                                            id: Number(
                                                                                tx.id
                                                                            ),
                                                                        }
                                                                    )
                                                                }
                                                            >
                                                                {t(
                                                                    "account.deleteTx"
                                                                )}
                                                            </AlertDialogAction>
                                                        </div>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default AccountPage;
