import {type Control, type UseFieldArrayRemove, useFormContext} from "react-hook-form";
import {FullResourceDto} from "@repo/shared";
import {CustomButton, RHFCustomInput, RHFCustomSelect} from "@frontend/components/inputs";


type LinkAdderProps = {
    index: number;
    remove: UseFieldArrayRemove;
    control: Control<any>;
    selectedValues: string[];
    allOptions: string[];
}

export const LinkAdder = ({index, remove, control, selectedValues, allOptions}: LinkAdderProps) => {
    const { } = useFormContext<FullResourceDto>();

    const availableOptions = allOptions.filter(
        (opt) => !selectedValues.includes(opt)
    );

    return (
        <div>
            <RHFCustomInput
                name={`links.${index}.url`}
                control={control}
                title="Url"
                inputMode={"url"}
                withSpan={true}
            />

            <RHFCustomSelect
                name={`links.${index}.type`}  // или как у тебя хранится значение
                control={control}

                options={availableOptions.map(option => {
                    console.log(option);
                    return {
                        displayLabel: option,
                        label: option,
                        value: option
                    }
                })}
            />

            <CustomButton
                buttonType="danger"
                title="Delete"
                onClick={() => remove(index)}
            />
        </div>
    );
};