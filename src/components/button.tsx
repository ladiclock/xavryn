import { cn } from "@/lib/utils";
import { AnchorHTMLAttributes, ButtonHTMLAttributes, forwardRef } from "react";

export type ButtonVariant = keyof typeof VARIANT_CLASSES;
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonBaseProps {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    className?: string;
    children?: React.ReactNode;
}

type ButtonAsButton = ButtonBaseProps &
    ButtonHTMLAttributes<HTMLButtonElement> & {
        href?: undefined;
    };

type ButtonAsLink = ButtonBaseProps &
    AnchorHTMLAttributes<HTMLAnchorElement> & {
        href: string;
    };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const STYLE_CLASSES = {
    primary:
        "bg-accent text-white shadow-sm hover:opacity-90 active:opacity-80 active:shadow-none focus-visible:ring-accent focus-visible:ring-offset-2",
    secondary:
        "border border-line bg-panel text-ink shadow-xs hover:bg-panel-subtle active:bg-line-subtle active:shadow-none focus-visible:ring-accent",
    ghost: "bg-transparent text-soft hover:bg-panel-subtle hover:text-ink active:bg-line-subtle active:text-ink focus-visible:ring-accent",
    link: "bg-transparent text-soft hover:text-ink hover:underline font-medium active:opacity-70 focus-visible:ring-accent p-0 h-auto",
} as const;

const VARIANT_CLASSES = {
    primary: STYLE_CLASSES.primary,
    secondary: STYLE_CLASSES.secondary,
    ghost: STYLE_CLASSES.ghost,
    link: STYLE_CLASSES.link,
    "icon:primary": STYLE_CLASSES.primary,
    "icon:secondary": STYLE_CLASSES.secondary,
    "icon:ghost": STYLE_CLASSES.ghost,
    "icon:link": STYLE_CLASSES.link,
} as const satisfies Record<string, string>;

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-xs rounded-md gap-1.5",
    md: "h-9.5 px-4 text-sm rounded-lg gap-2",
    lg: "h-10.5 px-5 text-sm rounded-lg gap-2",
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: "h-8 w-8 text-xs rounded-md",
    md: "h-9.5 w-9.5 text-sm rounded-lg",
    lg: "h-10.5 w-10.5 text-sm rounded-lg",
};

const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>((props, ref) => {
    const { variant = "secondary", size = "md", className = "", children, ...rest } = props;

    const isLink = "href" in props && props.href !== undefined;
    const isIconVariant = variant.startsWith("icon:");
    const isLinkVariant = variant === "link" || variant === "icon:link";

    const spacingClasses = isLinkVariant ? "" : isIconVariant ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size];

    const baseClasses =
        "inline-flex cursor-pointer items-center justify-center font-medium transition focus-visible:ring-2 focus-visible:outline-none";

    const interactiveClasses = isLink
        ? "active:scale-[0.98]"
        : "disabled:cursor-not-allowed disabled:opacity-50 enabled:active:scale-[0.98]";

    const classes = cn(
        baseClasses,
        interactiveClasses,
        VARIANT_CLASSES[variant],
        spacingClasses,
        isLinkVariant ? "rounded active:scale-100" : "",
        className
    );

    if (isLink) {
        const { href, ...linkProps } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
            href: string;
        };

        return (
            <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} className={classes} {...linkProps}>
                {children}
            </a>
        );
    }

    const { type = "button", disabled, ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>;

    return (
        <button
            ref={ref as React.Ref<HTMLButtonElement>}
            type={type}
            disabled={disabled}
            className={classes}
            {...buttonProps}
        >
            {children}
        </button>
    );
});

Button.displayName = "Button";

export default Button;
