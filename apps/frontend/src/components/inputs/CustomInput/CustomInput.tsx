import styles from "./CustomInput.module.scss";
import React from "react";
import {type RegisterOptions, type UseFormRegister} from "react-hook-form";

export type CustomInputProps<T extends string | number | boolean = string> = Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value" | "defaultValue" | "checked"
> & {
    name: string;
    type?: "text" | "number" | "email" | "password" | "checkbox" | "radio" | "hidden" | "search";
    onChange?: (value: T) => void;
    value?: T;
    defaultValue?: T;
    checked?: boolean;
    register?: UseFormRegister<any>;
    rules?: RegisterOptions;
    readonly?: boolean;
    withSpan?: boolean;
    hiddenName?: string;
    hiddenValue?: string;
    pos?: "start" | "center" | "end";
};

export const CustomInput = <T extends string | number | boolean = string>(
    {
        name,
        value,
        defaultValue,
        onChange,
        type = "text",
        placeholder,
        className = "",
        title,
        withSpan = true,
        hiddenName,
        hiddenValue,
        onFocus,
        register,
        rules,
        disabled = false,
        readonly = false,
        pos = "center",
        ...props
    }: CustomInputProps<T>
) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val: string | number | boolean = e.target.value;

        if (type === "checkbox" || type === "radio") val = e.target.checked;
        else if (type === "number") val = e.target.value === "" ? "" : Number(e.target.value);

        if (onChange) onChange(val as T);
    };

    const isRequired =
        typeof rules?.required === "boolean"
            ? rules.required
            : typeof rules?.required === "object"
                ? Boolean(rules.required.value)
                : false;

    const getLabelPos = () => {
        switch (pos) {
            case "start":
                return styles.labelStart;
            case "end":
                return styles.labelEnd;
            case "center":
                return styles.labelCenter;
            default:
                return styles.labelCenter;
        }
    }

    const getInputByType = (type: "text" | "number" | "email" | "password" | "checkbox" | "radio" | "hidden" | "search") => {
        switch (type) {
            case "text":
                return <input
                    className={className}
                    id={name}
                    type={"text"}
                    value={(value as string | number) ?? ""}
                    defaultValue={defaultValue as string | number | undefined}
                    placeholder={placeholder}
                    onChange={handleChange}
                    onFocus={onFocus}
                    required={Boolean(rules?.required)}
                    disabled={disabled}
                    readOnly={readonly}
                    {...props}
                />
            case "checkbox":
                return <input
                    className={className}
                    id={name}
                    type={"checkbox"}
                    checked={Boolean(value ?? defaultValue)}
                    onChange={handleChange}
                    onFocus={onFocus}
                    required={Boolean(rules?.required)}
                    disabled={disabled}
                    readOnly={readonly}
                    {...props}
                />
            case "radio":
                return <input
                    className={className}
                    id={name}
                    type={'radio'}
                    checked={Boolean(value ?? defaultValue)}
                    onChange={handleChange}
                    onFocus={onFocus}
                    required={Boolean(rules?.required)}
                    disabled={disabled}
                    readOnly={readonly}
                    {...props}
                />

                default:
                    return <input
                        className={className}
                        id={name}
                        type={type}
                        value={(value as string | number) ?? ""}
                        defaultValue={defaultValue as string | number | undefined}
                        placeholder={placeholder}
                        onChange={handleChange}
                        onFocus={onFocus}
                        required={Boolean(rules?.required)}
                        disabled={disabled}
                        readOnly={readonly}
                        {...props}
                    />

        }
    }

    return (
        <div className={`${styles.customInput}`}>
            {withSpan && title && (
                <span
                    className={`${Boolean(isRequired) ? styles.customInput__required : ""} ${getLabelPos()}`}>{title}</span>
            )}
            {getInputByType(type)}
            {/*{type === "checkbox" || type === "radio" ? (*/}
            {/*    <input*/}
            {/*        className={className}*/}
            {/*        id={name}*/}
            {/*        type={type}*/}
            {/*        checked={Boolean(value ?? defaultValue)}*/}
            {/*        onChange={handleChange}*/}
            {/*        onFocus={onFocus}*/}
            {/*        required={Boolean(rules?.required)}*/}
            {/*        disabled={disabled}*/}
            {/*        readOnly={readonly}*/}
            {/*        {...props}*/}
            {/*    />*/}
            {/*) : (*/}
            {/*    <input*/}
            {/*        className={className}*/}
            {/*        id={name}*/}
            {/*        type={type}*/}
            {/*        value={(value as string | number) ?? ""}*/}
            {/*        defaultValue={defaultValue as string | number | undefined}*/}
            {/*        placeholder={placeholder}*/}
            {/*        onChange={handleChange}*/}
            {/*        onFocus={onFocus}*/}
            {/*        required={Boolean(rules?.required)}*/}
            {/*        disabled={disabled}*/}
            {/*        readOnly={readonly}*/}
            {/*        {...props}*/}
            {/*    />*/}
            {/*)}*/}

            {hiddenName && hiddenValue && register && (
                <input type="hidden" {...register(hiddenName)} value={hiddenValue} />
            )}
        </div>
    );
};