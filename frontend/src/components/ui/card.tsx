import { cn } from "@/libs/cn";
import type { ComponentProps, ParentComponent } from "solid-js";
import { splitProps } from "solid-js";

export const Card = (props: ComponentProps<"div">) => {
    const [local, rest] = splitProps(props, ["class"]);

    return (
        <div
            class={cn(
                "rounded-xl bg-muted text-card-foreground shadow-sm",
                local.class
            )}
            {...rest}
        />
    );
};

export const CardHeader = (props: ComponentProps<"div">) => {
    const [local, rest] = splitProps(props, ["class"]);

    return (
        <div
            class={cn("flex flex-col space-y-1.5 p-6", local.class)}
            {...rest}
        />
    );
};

export const CardTitle: ParentComponent<ComponentProps<"h1">> = (props) => {
    const [local, rest] = splitProps(props, ["class", "children"]);

    return (
        <h1
            class={cn("font-semibold leading-none tracking-tight", local.class)}
            {...rest}
        >
            {local.children}
        </h1>
    );
};

export const CardDescription: ParentComponent<ComponentProps<"h3">> = (
    props
) => {
    const [local, rest] = splitProps(props, ["class", "children"]);

    return (
        <h3 class={cn("text-sm text-muted-foreground", local.class)} {...rest}>
            {local.children}
        </h3>
    );
};

export const CardContent = (props: ComponentProps<"div">) => {
    const [local, rest] = splitProps(props, ["class"]);

    return <div class={cn("p-6 pt-0", local.class)} {...rest} />;
};

export const CardFooter = (props: ComponentProps<"div">) => {
    const [local, rest] = splitProps(props, ["class"]);

    return (
        <div class={cn("flex items-center p-6 pt-0", local.class)} {...rest} />
    );
};
