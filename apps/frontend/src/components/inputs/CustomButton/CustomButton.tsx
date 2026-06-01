import styles from "./CustomButton.module.scss";
import React, {type ForwardedRef, forwardRef, type ReactNode} from "react";

interface CustomButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
    title?: string | ReactNode;
    buttonType?: "primary" | "secondary" | "warning" | "danger" | "success" | "transparent";
}

export const CustomButton = forwardRef<HTMLButtonElement, CustomButtonProps>(
    (
        {
            type = "button",
            buttonType = "primary",
            onClick,
            className = "",
            title = "Sign up",
            disabled = false,
            style,
            children,
            ...props
        },
        ref: ForwardedRef<HTMLButtonElement>
    ) => {
        const getStyles = () => {
            switch (buttonType) {
                case "primary":
                    return styles.custom_button__primary;
                case "secondary":
                    return styles.custom_button__secondary;
                case "warning":
                    return styles.custom_button__warning;
                case "danger":
                    return styles.custom_button__danger;
                case "success":
                    return styles.custom_button__success;
                case "transparent":
                    return styles.custom_button__transparent
                default:
                    return styles.custom_button__none;
            }
        };

        return (
            <button
                {...props}
                ref={ref}
                disabled={disabled}
                type={type}
                className={`${styles.custom_button} ${getStyles()} ${className}`}
                style={style}
                onClick={onClick}
            >
                {children ?? title}
            </button>
        );
    }
);

CustomButton.displayName = "CustomButton";