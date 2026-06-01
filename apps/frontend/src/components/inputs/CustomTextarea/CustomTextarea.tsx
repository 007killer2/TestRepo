import styles from "./CustomTextarea.module.scss";
import React, {type CSSProperties} from "react";
import {type Control, type RegisterOptions, useController} from "react-hook-form";

type CustomTextareaProps = {
    name: string;
    control: Control<any>;
    rules?: RegisterOptions;
    placeholder?: string;
    rows?: number;
    cols?: number;
    width?: string;
    backgroundColor?: string;
    border?: string;
    padding?: string;
    color?: string;
    borderRadius?: string;
    style?: CSSProperties;
    withSpan?: boolean;
    valueAsArray?: boolean; // новый пропс
};

export const CustomTextarea = ({
                                                                                        name,
                                                                                        control,
                                                                                        rules,
                                                                                        placeholder = "",
                                                                                        rows = 8,
                                                                                        cols = 50,
                                                                                        width,
                                                                                        backgroundColor,
                                                                                        border,
                                                                                        padding,
                                                                                        color,
                                                                                        borderRadius,
                                                                                        style, withSpan = true,
                                   valueAsArray = false,
                                                                                        ...rest
                                                                                    }: CustomTextareaProps) => {

    const { field, fieldState } = useController({
        name,
        control,
        rules,
        defaultValue: valueAsArray ? [] : "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (valueAsArray) {
            field.onChange(e.target.value.split("\n"));
        } else {
            field.onChange(e.target.value);
        }
    };

    const valueToDisplay = valueAsArray
        ? Array.isArray(field.value) ? field.value.join("\n") : ""
        : field.value || "";

    return (
        <div className={styles.customTextarea}>
            {(withSpan && placeholder) && <span>{placeholder}</span>}
            <textarea
                rows={rows}
                cols={cols}
                {...rest}
                value={valueToDisplay}
                onChange={handleChange}
                onBlur={field.onBlur}
                placeholder={placeholder}
                style={{
                    width: width || "100%",
                    lineHeight: 1.1,
                    resize: "none",
                    backgroundColor,
                    border,
                    padding,
                    color,
                    borderRadius,
                    ...style,
                }}
            />
            {fieldState.error && (
                <span style={{ color: "red" }}>{fieldState.error.message}</span>
            )}
        </div>
    );
};

