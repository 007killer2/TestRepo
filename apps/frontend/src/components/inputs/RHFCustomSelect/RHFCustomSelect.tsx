import {type Control, Controller} from "react-hook-form";
import {CustomSelect, CustomSelectProps} from "@frontend/components/inputs";


type RHFCustomSelectProps = Omit<CustomSelectProps, "value" | "onChange"> & {
    name: string;
    control: Control<any>;
    rules?: any;
};

export const RHFCustomSelect = ({ name, control, rules, ...props }: RHFCustomSelectProps) => {
    return (
        <Controller
            name={name}
            control={control}
            rules={rules}
            render={({ field }) => (
                <CustomSelect
                    {...props}
                    value={field.value}
                    onChange={field.onChange}
                />
            )}
        />
    );
};
