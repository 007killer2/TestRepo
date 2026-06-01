// import styles from "./RHFCustomInput.module.scss";
import {type Control, Controller, type RegisterOptions} from "react-hook-form";
import React from "react";
import {CustomInput, CustomInputProps} from "@frontend/components/inputs";

export type InputValue = string | number | boolean;


export type RHFCustomInputProps = Omit<CustomInputProps, "value" | "onChange" | "defaultValue"> & React.InputHTMLAttributes<HTMLInputElement> & {
    control: Control<any>;
    rules?: RegisterOptions;
    defaultValue?: InputValue;
    isRequired?: boolean;
};

export const RHFCustomInput: React.FC<RHFCustomInputProps> = ({ name, control, rules, defaultValue, isRequired = false, ...props }) => {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            defaultValue={defaultValue ?? (props.type === "checkbox" || props.type === "radio" ? false : "")}
            render={({ field, fieldState }) => (
                <>
                    <CustomInput
                        name={""}
                        value={field.value}
                        onChange={field.onChange}
                        onFocus={props.onFocus}
                        hiddenName={props.hiddenName}
                        hiddenValue={props.hiddenValue}
                        register={props.register}
                        rules={{ required: isRequired }}
                        {...props}
                    />
                    {fieldState.error && <span style={{ color: "red" }}>{fieldState.error.message}</span>}
                </>
            )}
        />
    );
};