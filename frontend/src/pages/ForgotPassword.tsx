import { createSignal, type Component } from "solid-js";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { A } from "@solidjs/router";
import { useI18n } from "@/i18n/provider";

const ForgotPassword: Component = () => {
    const { t } = useI18n();
    const [email, setEmail] = createSignal("");
    const [submitting, setSubmitting] = createSignal(false);
    const [done, setDone] = createSignal(false);
    const [error, setError] = createSignal<string | null>(null);

    async function onSubmit(e: Event) {
        e.preventDefault();
        if (submitting()) return;
        setError(null);
        setSubmitting(true);
        try {
            await fetch("/api/v1/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email() }),
            });
            setDone(true);
        } catch (err) {
            console.error(err);
            setError(t("forgot.networkError"));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section class="container mx-auto px-4 py-16 flex-1 flex items-center justify-center">
            <div class="w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>{t("forgot.title")}</CardTitle>
                        <CardDescription>
                            {t("forgot.subtitle")}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {done() ? (
                            <p class="text-sm">{t("forgot.done")}</p>
                        ) : (
                            <form onSubmit={onSubmit} class="space-y-4">
                                <div class="text-sm space-y-1">
                                    <label
                                        htmlFor="email"
                                        class="block font-medium"
                                    >
                                        {t("forgot.email")}
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        class="w-full rounded-md border px-3 py-2 bg-background"
                                        placeholder={t(
                                            "forgot.emailPlaceholder"
                                        )}
                                        value={email()}
                                        onInput={(e) =>
                                            setEmail(e.currentTarget.value)
                                        }
                                        required
                                    />
                                </div>
                                {error() && (
                                    <p class="text-destructive text-sm">
                                        {error()}
                                    </p>
                                )}
                                <div class="pt-2 space-y-3">
                                    <Button
                                        type="submit"
                                        class="w-full"
                                        disabled={submitting()}
                                    >
                                        {submitting()
                                            ? t("forgot.sending")
                                            : t("forgot.send")}
                                    </Button>
                                    <div class="flex items-center justify-between text-xs text-muted-foreground">
                                        <A
                                            href="/login"
                                            class="hover:underline"
                                        >
                                            {t("forgot.backToLogin")}
                                        </A>
                                        <A
                                            href="/register"
                                            class="hover:underline"
                                        >
                                            {t("forgot.register")}
                                        </A>
                                    </div>
                                </div>
                            </form>
                        )}
                    </CardContent>
                    <CardFooter>
                        <p class="text-xs text-muted-foreground">
                            {t("forgot.footerNote")}
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </section>
    );
};

export default ForgotPassword;
