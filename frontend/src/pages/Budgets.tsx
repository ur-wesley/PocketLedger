import {
    createEffect,
    createMemo,
    createSignal,
    Show,
    type Component,
} from "solid-js";
import { useNavigate } from "@solidjs/router";
import { useQuery, useMutation } from "@tanstack/solid-query";
import { getJson, postJson, patchJson, deleteJson } from "@/api/http";
import type { components } from "@/api/client";
import Sidebar from "@/components/Sidebar";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import { useUser } from "@/store/user";
import { useApp } from "@/store/app";

const BudgetsPage: Component = () => {
    const navigate = useNavigate();
    const [user] = useUser();
    const [app, appActions] = useApp();
    const { t } = useI18n();

    createEffect(() => {
        if (!user.isAuthenticated) navigate("/login", { replace: true });
    });

    const isPremium = () => Boolean(user.currentUser?.is_premium);

    const budgetsQuery = useQuery<
        components["schemas"]["BudgetListEnvelope"],
        Error
    >(() => ({
        queryKey: ["budgets"],
        queryFn: () =>
            getJson<components["schemas"]["BudgetListEnvelope"]>(
                "/api/v1/budgets"
            ),
    }));

    createEffect(() => {
        const list = budgetsQuery.data?.data;
        if (list) appActions.setBudgets(list);
    });

    const [createOpen, setCreateOpen] = createSignal(false);
    const [editId, setEditId] = createSignal<number | null>(null);
    const [title, setTitle] = createSignal("");
    const [amount, setAmount] = createSignal<string>("");
    const [start, setStart] = createSignal<string>("");
    const [end, setEnd] = createSignal<string>("");

    const canCreateMore = () => isPremium() || app.budgets.length < 3;

    const createBudget = useMutation<
        components["schemas"]["BudgetEnvelope"],
        Error,
        {
            title: string;
            amount: number;
            start_date?: string;
            end_date?: string;
        }
    >(() => ({
        mutationFn: (body) => postJson("/api/v1/budgets", body),
        onSuccess: (data) => {
            const b = data.data;
            if (b) appActions.setBudgets([...(app.budgets ?? []), b]);
            setCreateOpen(false);
            setTitle("");
            setAmount("");
            setStart("");
            setEnd("");
        },
    }));

    const updateBudget = useMutation<
        components["schemas"]["BudgetEnvelope"],
        Error,
        {
            id: number;
            title?: string;
            amount?: number;
            start_date?: string;
            end_date?: string;
        }
    >(() => ({
        mutationFn: ({ id, ...body }) =>
            patchJson(`/api/v1/budgets/${id}`, body),
        onSuccess: (data) => {
            const b = data.data;
            if (b)
                appActions.setBudgets(
                    app.budgets.map((x) => (x.id === b.id ? b : x))
                );
            setEditId(null);
            setTitle("");
            setAmount("");
            setStart("");
            setEnd("");
        },
    }));

    const deleteBudget = useMutation<
        components["schemas"]["OkEnvelope"],
        Error,
        { id: number }
    >(() => ({
        mutationFn: async ({ id }) => {
            await deleteJson(`/api/v1/budgets/${id}`);
            return {
                data: { ok: true },
            } as components["schemas"]["OkEnvelope"];
        },
        onSuccess: (_, vars) => {
            appActions.setBudgets(app.budgets.filter((b) => b.id !== vars.id));
        },
    }));

    const onOpenCreate = () => {
        if (!canCreateMore()) {
            setGatingOpen(true);
            return;
        }
        setCreateOpen(true);
    };

    const [gatingOpen, setGatingOpen] = createSignal(false);

    const currentEditing = createMemo(() =>
        app.budgets.find((b) => b.id === editId())
    );

    createEffect(() => {
        const b = currentEditing();
        if (b) {
            setTitle(b.title ?? "");
            setAmount(b.amount_limit ? String(b.amount_limit) : "");
            setStart(b.start_date ?? "");
            setEnd(b.end_date ?? "");
        }
    });

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6 space-y-6">
                <div class="flex items-center justify-between">
                    <h1 class="text-2xl font-semibold">{t("budgets.title")}</h1>
                    <div class="flex items-center gap-2">
                        <Dialog
                            open={createOpen()}
                            onOpenChange={setCreateOpen}
                        >
                            <Button onClick={onOpenCreate}>
                                {t("budgets.add")}
                            </Button>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {t("budgets.createTitle")}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t("budgets.createDesc")}
                                    </DialogDescription>
                                </DialogHeader>
                                <form
                                    class="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        createBudget.mutate({
                                            title: title().trim(),
                                            amount: Number(amount() || 0),
                                            ...(start()
                                                ? { start_date: start() }
                                                : {}),
                                            ...(end()
                                                ? { end_date: end() }
                                                : {}),
                                        });
                                    }}
                                >
                                    <div class="text-sm space-y-1">
                                        <label class="block font-medium">
                                            <span class="mb-1 block">
                                                {t("budgets.fields.title")}
                                            </span>
                                            <input
                                                class="w-full rounded-md border px-3 py-2 bg-background"
                                                value={title()}
                                                onInput={(e) =>
                                                    setTitle(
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
                                                {t("budgets.fields.amount")}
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
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div class="text-sm space-y-1">
                                            <label class="block font-medium">
                                                <span class="mb-1 block">
                                                    {t("budgets.fields.start")}
                                                </span>
                                                <input
                                                    type="date"
                                                    class="w-full rounded-md border px-3 py-2 bg-background"
                                                    value={start()}
                                                    onInput={(e) =>
                                                        setStart(
                                                            e.currentTarget
                                                                .value
                                                        )
                                                    }
                                                />
                                            </label>
                                        </div>
                                        <div class="text-sm space-y-1">
                                            <label class="block font-medium">
                                                <span class="mb-1 block">
                                                    {t("budgets.fields.end")}
                                                </span>
                                                <input
                                                    type="date"
                                                    class="w-full rounded-md border px-3 py-2 bg-background"
                                                    value={end()}
                                                    onInput={(e) =>
                                                        setEnd(
                                                            e.currentTarget
                                                                .value
                                                        )
                                                    }
                                                />
                                            </label>
                                        </div>
                                    </div>
                                    {createBudget.error && (
                                        <p class="text-destructive text-sm">
                                            {createBudget.error.message}
                                        </p>
                                    )}
                                    <div class="flex justify-end gap-2 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setCreateOpen(false)}
                                        >
                                            {t("common.close")}
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={createBudget.isPending}
                                        >
                                            {createBudget.isPending
                                                ? t("common.creating")
                                                : t("common.create")}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <section class="rounded-xl bg-muted/60 p-4 space-y-3">
                    <div class="flex items-center justify-between">
                        <h2 class="text-lg font-medium">
                            {t("budgets.listTitle")}
                        </h2>
                        <div class="text-sm text-muted-foreground">
                            <Show when={!isPremium()}>
                                <span>
                                    {t("budgets.freeLimit", { count: 3 })}
                                </span>
                            </Show>
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-sm">
                            <thead class="text-muted-foreground text-left">
                                <tr>
                                    <th class="py-2 pr-3">
                                        {t("common.fields.name")}
                                    </th>
                                    <th class="py-2 pr-3">
                                        {t("common.table.amount")}
                                    </th>
                                    <th class="py-2 pr-3">
                                        {t("budgets.fields.period")}
                                    </th>
                                    <th class="py-2 pr-3 text-right">
                                        {t("common.table.total")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {(app.budgets ?? []).map((b) => (
                                    <tr>
                                        <td class="py-2 pr-3">{b.title}</td>
                                        <td class="py-2 pr-3">
                                            {b.amount_limit ?? ""}
                                        </td>
                                        <td class="py-2 pr-3">
                                            {b.start_date} – {b.end_date}
                                        </td>
                                        <td class="py-2 pl-3 text-right">
                                            <div class="flex gap-2 justify-end">
                                                <Button
                                                    variant="outline"
                                                    onClick={() =>
                                                        setEditId(Number(b.id))
                                                    }
                                                >
                                                    {t("common.edit")}
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button
                                                            variant="destructive"
                                                            disabled={
                                                                deleteBudget.isPending
                                                            }
                                                        >
                                                            {t("common.delete")}
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>
                                                                {t(
                                                                    "common.delete"
                                                                )}
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                {t(
                                                                    "budgets.deleteConfirm"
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
                                                                    b.id &&
                                                                    deleteBudget.mutate(
                                                                        {
                                                                            id: Number(
                                                                                b.id
                                                                            ),
                                                                        }
                                                                    )
                                                                }
                                                            >
                                                                {t(
                                                                    "common.delete"
                                                                )}
                                                            </AlertDialogAction>
                                                        </div>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <Dialog
                    open={editId() !== null}
                    onOpenChange={(v) => !v && setEditId(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{t("budgets.editTitle")}</DialogTitle>
                            <DialogDescription>
                                {t("budgets.editDesc")}
                            </DialogDescription>
                        </DialogHeader>
                        <form
                            class="space-y-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                const id = editId();
                                if (!id) return;
                                updateBudget.mutate({
                                    id,
                                    title: title().trim(),
                                    amount: Number(amount() || 0),
                                    ...(start() ? { start_date: start() } : {}),
                                    ...(end() ? { end_date: end() } : {}),
                                });
                            }}
                        >
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("budgets.fields.title")}
                                    </span>
                                    <input
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        value={title()}
                                        onInput={(e) =>
                                            setTitle(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            <div class="text-sm space-y-1">
                                <label class="block font-medium">
                                    <span class="mb-1 block">
                                        {t("budgets.fields.amount")}
                                    </span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        value={amount()}
                                        onInput={(e) =>
                                            setAmount(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </label>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div class="text-sm space-y-1">
                                    <label class="block font-medium">
                                        <span class="mb-1 block">
                                            {t("budgets.fields.start")}
                                        </span>
                                        <input
                                            type="date"
                                            class="w-full rounded-md border px-3 py-2 bg-background"
                                            value={start()}
                                            onInput={(e) =>
                                                setStart(e.currentTarget.value)
                                            }
                                        />
                                    </label>
                                </div>
                                <div class="text-sm space-y-1">
                                    <label class="block font-medium">
                                        <span class="mb-1 block">
                                            {t("budgets.fields.end")}
                                        </span>
                                        <input
                                            type="date"
                                            class="w-full rounded-md border px-3 py-2 bg-background"
                                            value={end()}
                                            onInput={(e) =>
                                                setEnd(e.currentTarget.value)
                                            }
                                        />
                                    </label>
                                </div>
                            </div>
                            {updateBudget.error && (
                                <p class="text-destructive text-sm">
                                    {updateBudget.error.message}
                                </p>
                            )}
                            <div class="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditId(null)}
                                >
                                    {t("common.close")}
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={updateBudget.isPending}
                                >
                                    {updateBudget.isPending
                                        ? t("common.saving")
                                        : t("common.save")}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>

                <Dialog open={gatingOpen()} onOpenChange={setGatingOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {t("analyze.premiumRequired")}
                            </DialogTitle>
                            <DialogDescription>
                                {t("budgets.limitDesc")}
                            </DialogDescription>
                        </DialogHeader>
                        <div class="flex justify-end gap-2 pt-2">
                            <Button
                                variant="outline"
                                onClick={() => setGatingOpen(false)}
                            >
                                {t("common.close")}
                            </Button>
                            <Button onClick={() => navigate("/profile")}>
                                {t("billing.goProfile")}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </main>
        </div>
    );
};

export default BudgetsPage;
