import type { Component } from "solid-js";
import { Show, createEffect } from "solid-js";
import { useUser } from "@/store/user";
import { useMutation, useQuery } from "@tanstack/solid-query";
import type { components } from "@/api/client";
import { getJson, postJson } from "@/api/http";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import Sidebar from "@/components/Sidebar";
import { useNavigate } from "@solidjs/router";

const Profile: Component = () => {
    const [user] = useUser();
    const { t } = useI18n();
    const navigate = useNavigate();

    createEffect(() => {
        if (user.isLoading) return;
        if (!user.isAuthenticated) navigate("/login", { replace: true });
    });

    const statusQuery = useQuery<
        components["schemas"]["SubscriptionEnvelope"],
        Error
    >(() => ({
        queryKey: ["subscription-status"],
        queryFn: () =>
            getJson<components["schemas"]["SubscriptionEnvelope"]>(
                "/api/v1/subscriptions/status"
            ),
    }));

    const createSub = useMutation<
        components["schemas"]["CheckoutEnvelope"],
        Error,
        { plan: string }
    >(() => ({
        mutationFn: (body) => postJson("/api/v1/subscriptions/create", body),
        onSuccess: (data) => {
            const url = data.data?.url;
            if (url) window.location.href = url;
        },
    }));

    const manageSub = useMutation<{ data?: { url?: string } }, Error, {}>(
        () => ({
            mutationFn: () => getJson("/api/v1/subscriptions/portal"),
            onSuccess: (data) => {
                const url = data.data?.url;
                if (url) window.location.href = url;
            },
        })
    );

    const active = () => Boolean(statusQuery.data?.data?.active);

    return (
        <div class="min-h-screen flex">
            <Sidebar />
            <main class="flex-1 p-6 space-y-6">
                <h1 class="text-2xl font-semibold">{t("profile.title")}</h1>
                <div class="rounded-xl bg-muted/60 p-4">
                    <div class="grid gap-2 text-sm">
                        <div>
                            <span class="font-medium">{t("profile.name")}</span>{" "}
                            {user.currentUser?.name}
                        </div>
                        <div>
                            <span class="font-medium">
                                {t("profile.email")}
                            </span>{" "}
                            {user.currentUser?.email}
                        </div>
                    </div>
                </div>

                <section class="rounded-xl bg-muted/60 p-4 space-y-3">
                    <h2 class="text-lg font-medium">
                        {t("profile.subscription")}
                    </h2>
                    <Show
                        when={!statusQuery.isLoading}
                        fallback={
                            <p class="text-sm text-muted-foreground">
                                {t("profile.loading")}
                            </p>
                        }
                    >
                        <div class="text-sm grid gap-1">
                            <div>
                                <span class="font-medium">
                                    {t("profile.status")}
                                </span>{" "}
                                {statusQuery.data?.data?.stripe_status ??
                                    (active()
                                        ? t("profile.active")
                                        : t("profile.inactive"))}
                            </div>
                            <div>
                                <span class="font-medium">
                                    {t("profile.plan")}
                                </span>{" "}
                                {statusQuery.data?.data?.stripe_price ?? "-"}
                            </div>
                            <div>
                                <span class="font-medium">
                                    {t("profile.onTrial")}
                                </span>{" "}
                                {statusQuery.data?.data?.on_trial
                                    ? t("common.yes")
                                    : t("common.no")}
                            </div>
                            <div>
                                <span class="font-medium">
                                    {t("profile.canceled")}
                                </span>{" "}
                                {statusQuery.data?.data?.canceled
                                    ? t("common.yes")
                                    : t("common.no")}
                            </div>
                            <Show when={statusQuery.data?.data?.ends_at}>
                                <div>
                                    <span class="font-medium">
                                        {t("profile.endedAt")}
                                    </span>{" "}
                                    {statusQuery.data?.data?.ends_at}
                                </div>
                            </Show>
                        </div>
                        <div class="flex gap-2 mt-2">
                            <Show when={!active()}>
                                <Button
                                    disabled={createSub.isPending}
                                    onClick={() =>
                                        createSub.mutate({
                                            plan: "basic_monthly",
                                        })
                                    }
                                >
                                    {createSub.isPending
                                        ? t("profile.openingCheckout")
                                        : t("profile.startSub")}
                                </Button>
                            </Show>
                            <Show when={active()}>
                                <Button
                                    variant="outline"
                                    disabled={manageSub.isPending}
                                    onClick={() => manageSub.mutate({})}
                                >
                                    {manageSub.isPending
                                        ? t("profile.managing")
                                        : t("profile.manageSub")}
                                </Button>
                            </Show>
                        </div>
                        <div class="mt-4 text-sm rounded-md border p-3 bg-background">
                            <div class="font-medium mb-1">
                                {t("home.pricing.pro.title")} —{" "}
                                {t("home.pricing.pro.price")}{" "}
                                {t("home.pricing.pro.perMonth")}
                            </div>
                            <ul class="list-disc ml-5 space-y-1">
                                <li>{t("home.pricing.pro.f1")}</li>
                                <li>{t("home.pricing.pro.f2")}</li>
                                <li>{t("home.pricing.pro.f3")}</li>
                            </ul>
                        </div>
                    </Show>
                </section>
            </main>
        </div>
    );
};

export default Profile;
