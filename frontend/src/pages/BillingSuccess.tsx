import {
    createEffect,
    createSignal,
    type Component,
    onCleanup,
} from "solid-js";
import { useNavigate, useSearchParams } from "@solidjs/router";
import { useQuery } from "@tanstack/solid-query";
import { getJson } from "@/api/http";
import type { components } from "@/api/client";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import { useUser } from "@/store/user";

const BillingSuccess: Component = () => {
    const navigate = useNavigate();
    const [, userActions] = useUser();
    const [params] = useSearchParams();
    const sessionId = () => params.session_id as string | undefined;
    const [tick, setTick] = createSignal(0);
    const { t } = useI18n();

    const statusQuery = useQuery<
        components["schemas"]["SubscriptionEnvelope"],
        Error
    >(() => ({
        queryKey: ["subscription-status", tick()],
        queryFn: () =>
            getJson<components["schemas"]["SubscriptionEnvelope"]>(
                "/api/v1/subscriptions/status"
            ),
    }));

    let timer: number | undefined;

    createEffect(() => {
        const active = Boolean(statusQuery.data?.data?.active);
        if (active) {
            userActions
                .fetchMe()
                .finally(() => navigate("/dashboard", { replace: true }));
        } else if (!statusQuery.isLoading) {
            timer = window.setTimeout(() => setTick((v) => v + 1), 1500);
        }
    });

    onCleanup(() => {
        if (timer) window.clearTimeout(timer);
    });

    return (
        <section class="container mx-auto px-4 py-20 text-center">
            <div class="mx-auto max-w-md space-y-4">
                <span class="i-mdi-check-circle text-4xl text-green-600" />
                <h1 class="text-2xl font-semibold">
                    {t("billing.processing")}
                </h1>
                <p class="text-sm text-muted-foreground">
                    {t("billing.session")} {sessionId() ?? "unknown"}
                </p>
                <p class="text-sm text-muted-foreground">{t("billing.note")}</p>
                <div class="flex items-center justify-center gap-2">
                    <Button
                        onClick={() => statusQuery.refetch()}
                        disabled={statusQuery.isLoading}
                    >
                        {t("billing.refresh")}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => navigate("/profile")}
                    >
                        {t("billing.goProfile")}
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default BillingSuccess;
