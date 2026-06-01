import styles from "./LinksSection.module.scss";
import {useFormContext} from "react-hook-form";
import {UpdateUserRequestDto} from "@repo/shared";
import {allowedLinksType} from "@frontend/utils/utils";
import {RHFCustomInput} from "@frontend/components/inputs";
import {SectionWrapper} from "@frontend/components/wrappers";

type LinksSectionProps = {}

export const LinksSection = ({}: LinksSectionProps) => {
    const {control, register} = useFormContext<UpdateUserRequestDto>();
    return (
        allowedLinksType.map((link, index) => {
            return (
                <RHFCustomInput
                    key={link}
                    withSpan={true}
                    title={link}
                    name={`links.${index}.url`}
                    control={control}
                    hiddenName={`links.${index}.type`}
                    hiddenValue={link}
                    register={register}
                    // rules={{
                    //     pattern: {
                    //         value: urlReg,
                    //         message: "Incorrect url"
                    //     }
                    // }}
                />
            )
        })
    );
};