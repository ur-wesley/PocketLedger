import type { Component } from "solid-js";
import { A } from "@solidjs/router";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { useI18n } from "@/i18n/provider";

const Home: Component = () => {
    const { t } = useI18n();
    return (
        <>
            <section class="container mx-auto px-4 py-16 text-center">
                <div class="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    <span class="i-mdi-sparkles text-primary" />
                    <span>{t("home.badgeNew")}</span>
                </div>
                <h1 class="mt-6 text-4xl md:text-5xl font-bold tracking-tight">
                    {t("home.heroTitle")}
                </h1>
                <p class="mt-4 text-muted-foreground max-w-2xl mx-auto">
                    {t("home.heroSubtitle")}
                </p>
                <div class="mt-8 flex items-center justify-center gap-4">
                    <Button as={A} href="/login" size="lg">
                        {t("home.ctaLogin")}
                    </Button>
                    <a
                        href="#pricing"
                        class="rounded-md px-4 py-2 text-sm bg-accent text-accent-foreground hover:bg-accent/90"
                    >
                        {t("home.ctaPricing")}
                    </a>
                </div>
            </section>

            <section
                id="features"
                class="container mx-auto px-4 py-12 md:py-16"
            >
                <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-center">
                    {t("home.featuresTitle")}
                </h2>
                <p class="text-muted-foreground text-center mt-2 max-w-2xl mx-auto">
                    {t("home.featuresSubtitle")}
                </p>
                <div class="mt-8 grid gap-6 md:grid-cols-3">
                    <Card class="bg-accent/20">
                        <CardHeader>
                            <CardTitle class="flex items-center gap-2">
                                <span class="i-mdi-chart-line text-primary text-xl" />
                                <span>{t("home.insights.title")}</span>
                            </CardTitle>
                            <CardDescription>
                                {t("home.insights.desc")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul class="space-y-2 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.insights.f1")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.insights.f2")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.insights.f3")}</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                    <Card class="bg-accent/20">
                        <CardHeader>
                            <CardTitle class="flex items-center gap-2">
                                <span class="i-mdi-wallet text-primary text-xl" />
                                <span>{t("home.budgeting.title")}</span>
                            </CardTitle>
                            <CardDescription>
                                {t("home.budgeting.desc")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul class="space-y-2 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.budgeting.f1")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.budgeting.f2")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.budgeting.f3")}</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                    <Card class="bg-accent/20">
                        <CardHeader>
                            <CardTitle class="flex items-center gap-2">
                                <span class="i-mdi-shield-check text-primary text-xl" />
                                <span>{t("home.privacy.title")}</span>
                            </CardTitle>
                            <CardDescription>
                                {t("home.privacy.desc")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul class="space-y-2 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.privacy.f1")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.privacy.f2")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check-circle text-green-600 mt-0.5" />
                                    <span>{t("home.privacy.f3")}</span>
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </section>

            <section id="pricing" class="container mx-auto px-4 py-12 md:py-16">
                <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-center">
                    {t("home.pricing.title")}
                </h2>
                <p class="text-muted-foreground text-center mt-2 max-w-2xl mx-auto">
                    {t("home.pricing.subtitle")}
                </p>
                <div class="mt-8 mx-auto max-w-4xl grid gap-6 grid-cols-1 md:grid-cols-2 justify-center justify-items-center">
                    <Card class="bg-muted/60">
                        <CardHeader>
                            <CardTitle>
                                {t("home.pricing.free.title")}
                            </CardTitle>
                            <CardDescription>
                                {t("home.pricing.free.desc")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div class="text-3xl font-bold">€0</div>
                            <ul class="mt-4 space-y-2 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.free.f1")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.free.f2")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.free.f3")}</span>
                                </li>
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button as={A} href="/login" class="w-full">
                                {t("home.pricing.free.cta")}
                            </Button>
                        </CardFooter>
                    </Card>
                    <Card class="bg-primary/10">
                        <CardHeader>
                            <CardTitle class="flex items-center justify-between">
                                <span>{t("home.pricing.pro.title")}</span>
                                <span class="text-xs rounded-full bg-primary/10 text-primary px-2 py-0.5">
                                    {t("home.pricing.pro.badge")}
                                </span>
                            </CardTitle>
                            <CardDescription>
                                {t("home.pricing.pro.desc")}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div class="text-3xl font-bold">
                                <span>{t("home.pricing.pro.price")}</span>
                                <span class="text-base font-medium text-muted-foreground">
                                    {t("home.pricing.pro.perMonth")}
                                </span>
                            </div>
                            <ul class="mt-4 space-y-2 text-sm">
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.pro.f1")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.pro.f2")}</span>
                                </li>
                                <li class="flex items-start gap-2">
                                    <span class="i-mdi-check text-green-600 mt-0.5" />
                                    <span>{t("home.pricing.pro.f3")}</span>
                                </li>
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button as={A} href="/login" class="w-full">
                                {t("home.pricing.pro.cta")}
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </section>
        </>
    );
};

export default Home;
