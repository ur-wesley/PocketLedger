import type { Component } from "solid-js";
import { createEffect, createSignal, Show, For } from "solid-js";
import { A, useLocation, useNavigate } from "@solidjs/router";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import { useApp } from "@/store/app";
import { useUser } from "@/store/user";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useMutation, useQuery } from "@tanstack/solid-query";
import { getJson, postJson } from "@/api/http";
import type { components } from "@/api/client";

export const Sidebar: Component = () => {
    const [open, setOpen] = createSignal(true);
    const { t, locale, setLocale } = useI18n();
    const [app, appActions] = useApp();
    const [user, userActions] = useUser();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path: string) => location.pathname.startsWith(path);
    const activeClass = "bg-accent text-accent-foreground";
    const isPremium = () => Boolean(user.currentUser?.is_premium);
    const isAdmin = () => user.currentUser?.role === "admin";

    const [addOpen, setAddOpen] = createSignal(false);
    const [premiumOpen, setPremiumOpen] = createSignal(false);
    const [name, setName] = createSignal("");
    const [currency, setCurrency] = createSignal("EUR");

    const accountsQuery = useQuery<
        components["schemas"]["AccountListEnvelope"],
        Error
    >(() => ({
        queryKey: ["accounts"],
        queryFn: () =>
            getJson<components["schemas"]["AccountListEnvelope"]>(
                "/api/v1/accounts"
            ),
    }));

    createEffect(() => {
        const list = accountsQuery.data?.data;
        if (list) appActions.setAccounts(list);
    });

    const createAccount = useMutation<
        components["schemas"]["AccountEnvelope"],
        Error,
        { name: string; currency?: string }
    >(() => ({
        mutationFn: (body) => postJson("/api/v1/accounts", body),
        onSuccess: (data) => {
            const acc = data.data;
            if (acc) appActions.setAccounts([...app.accounts, acc]);
            setAddOpen(false);
            setName("");
            setCurrency("EUR");
        },
    }));

    const onAddAccountClick = () => {
        if (!isPremium() && app.accounts.length >= 1) {
            setPremiumOpen(true);
            return;
        }
        setAddOpen(true);
    };

    return (
        <aside class={open() ? "w-64 transition-all" : "w-14 transition-all"}>
            <div class="h-screen sticky top-0 bg-muted/60 p-3 flex flex-col gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setOpen((v) => !v)}
                    aria-label={t("dashboard.toggleSidebar")}
                >
                    <span class={open() ? "i-mdi-backburger" : "i-mdi-menu"} />
                </Button>
                <nav class="flex-1 space-y-1">
                    <Show when={isAdmin()}>
                        <Button
                            as={A}
                            href="/admin"
                            variant="ghost"
                            class={`w-full justify-start gap-2 ${
                                isActive("/admin") ? activeClass : ""
                            }`}
                            aria-current={
                                isActive("/admin") ? "page" : undefined
                            }
                        >
                            <span class="i-mdi-shield-account p-1" />
                            <Show when={open()}>
                                <span>{t("admin.title")}</span>
                            </Show>
                        </Button>
                    </Show>
                    <Button
                        as={A}
                        href="/dashboard"
                        variant="ghost"
                        class={`w-full justify-start gap-2 ${
                            isActive("/dashboard") ? activeClass : ""
                        }`}
                        aria-current={
                            isActive("/dashboard") ? "page" : undefined
                        }
                    >
                        <span class="i-mdi-view-dashboard p-1" />
                        <Show when={open()}>
                            <span>{t("dashboard.overview")}</span>
                        </Show>
                    </Button>
                    <Button
                        as={A}
                        href="/profile"
                        variant="ghost"
                        class={`w-full justify-start gap-2 ${
                            isActive("/profile") ? activeClass : ""
                        }`}
                        aria-current={isActive("/profile") ? "page" : undefined}
                    >
                        <span class="i-mdi-account-circle p-1" />
                        <Show when={open()}>
                            <span class="flex items-center gap-2">
                                <span>{t("dashboard.profile")}</span>
                                <Show when={isPremium()}>
                                    <span class="text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5">
                                        {t("common.pro")}
                                    </span>
                                </Show>
                            </span>
                        </Show>
                    </Button>
                    <Button
                        as={A}
                        href="/analyze"
                        variant="ghost"
                        class={`w-full justify-start gap-2 ${
                            isActive("/analyze") ? activeClass : ""
                        }`}
                        aria-current={isActive("/analyze") ? "page" : undefined}
                    >
                        <span class="i-mdi-poll p-1" />
                        <Show when={open()}>
                            <span>{t("sidebar.analyze")}</span>
                        </Show>
                    </Button>
                    <Button
                        as={A}
                        href="/budgets"
                        variant="ghost"
                        class={`w-full justify-start gap-2 ${
                            isActive("/budgets") ? activeClass : ""
                        }`}
                        aria-current={isActive("/budgets") ? "page" : undefined}
                    >
                        <span class="i-mdi-wallet p-1" />
                        <Show when={open()}>
                            <span>{t("budgets.title")}</span>
                        </Show>
                    </Button>
                    <div class="pt-2">
                        <Show when={open()}>
                            <div class="text-xs uppercase text-muted-foreground px-2 mb-1">
                                {t("sidebar.accounts")}
                            </div>
                        </Show>
                        <Button
                            variant="outline"
                            class="w-full justify-start gap-2"
                            onClick={onAddAccountClick}
                        >
                            <span class="i-mdi-plus" />
                            <Show when={open()}>
                                <span>{t("sidebar.addAccount")}</span>
                            </Show>
                        </Button>
                        <Dialog
                            open={premiumOpen()}
                            onOpenChange={setPremiumOpen}
                        >
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {t("analyze.premiumRequired")}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t("analyze.premiumUpsell")}
                                    </DialogDescription>
                                </DialogHeader>
                                <div class="flex justify-end gap-2 pt-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => setPremiumOpen(false)}
                                    >
                                        {t("common.close")}
                                    </Button>
                                    <Button as={A} href="/profile">
                                        {t("billing.goProfile")}
                                    </Button>
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Dialog open={addOpen()} onOpenChange={setAddOpen}>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        {t("sidebar.addAccount")}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {t("sidebar.addAccountDesc")}
                                    </DialogDescription>
                                </DialogHeader>
                                <form
                                    class="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        createAccount.mutate({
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
                                    {createAccount.error && (
                                        <p class="text-destructive text-sm">
                                            {createAccount.error.message}
                                        </p>
                                    )}
                                    <div class="flex justify-end gap-2 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setAddOpen(false)}
                                        >
                                            {t("common.close")}
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={createAccount.isPending}
                                        >
                                            {createAccount.isPending
                                                ? t("common.creating")
                                                : t("common.create")}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <div class="mt-2 space-y-1">
                            <For each={app.accounts}>
                                {(acc) => (
                                    <Button
                                        as={A}
                                        href={`/accounts/${acc.id}`}
                                        variant="ghost"
                                        class={`w-full justify-start gap-2 ${
                                            isActive(`/accounts/${acc.id}`)
                                                ? activeClass
                                                : ""
                                        }`}
                                        aria-current={
                                            isActive(`/accounts/${acc.id}`)
                                                ? "page"
                                                : undefined
                                        }
                                    >
                                        <span class="i-mdi-bank" />
                                        <Show when={open()}>
                                            <span>{acc.name}</span>
                                        </Show>
                                    </Button>
                                )}
                            </For>
                        </div>
                    </div>
                </nav>
                <div class="mt-auto space-y-2">
                    <div class="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                                const current =
                                    document.documentElement.getAttribute(
                                        "data-kb-theme"
                                    ) === "dark"
                                        ? "dark"
                                        : "light";
                                const next =
                                    current === "dark" ? "light" : "dark";
                                document.documentElement.setAttribute(
                                    "data-kb-theme",
                                    next
                                );
                                localStorage.setItem("theme", next);
                            }}
                            aria-label={t("common.themeToggleLabel")}
                        >
                            <span class="i-mdi-theme-light-dark text-xl" />
                        </Button>
                        <select
                            class="border bg-background text-foreground rounded px-2 py-1 text-sm flex-1"
                            value={locale()}
                            onChange={(e) => {
                                const next = e.currentTarget.value as
                                    | "en"
                                    | "de";
                                setLocale(next);
                                localStorage.setItem("locale", next);
                            }}
                            aria-label={t("common.language")}
                        >
                            <option value="en">{t("common.english")}</option>
                            <option value="de">{t("common.german")}</option>
                        </select>
                    </div>
                    <Button
                        variant="outline"
                        onClick={async () => {
                            await userActions.logout();
                            navigate("/login", { replace: true });
                        }}
                    >
                        <span class="i-mdi-logout mr-2" />
                        <Show when={open()}>
                            <span>{t("dashboard.logout")}</span>
                        </Show>
                    </Button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
