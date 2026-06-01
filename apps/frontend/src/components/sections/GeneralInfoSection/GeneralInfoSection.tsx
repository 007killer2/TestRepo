import styles from "./GeneralInfoSection.module.scss";
import {Controller, useFormContext} from "react-hook-form";
import {UpdateUserRequestDto} from "@repo/shared";
import {SectionWrapper} from "@frontend/components/wrappers";
import {RHFCustomInput, RHFCustomSelect, SingleImageUploader} from "@frontend/components/inputs";
import {allowedRoles} from "@frontend/utils/utils";
import {Badge} from "@frontend/components/badges";

type GeneralInfoSectionProps = {
    isAdmin: boolean;
}

export const GeneralInfoSection = ({isAdmin}: GeneralInfoSectionProps) => {
    const {control} = useFormContext<UpdateUserRequestDto>();

    return (
        <SectionWrapper className={styles.generalInfoSection} title={"Base info"} legendLevel={3} >
            <div className={styles.baseInputsContainer}>
                <Controller
                    name={"avatar"}
                    render={({field}) => {
                        // return <AvatarUploader onChange={field.onChange} />
                        return <SingleImageUploader onChange={field.onChange} value={field.value} name={"avatar"}  isAvatar />
                    }}
                />

                <div>
                    <RHFCustomInput name={"username"} control={control} withSpan={true} title={"Username"}
                                    // rules={{required: {value: true, message: "Username is required"}}}
                    />

                    {isAdmin && (
                        <label htmlFor="role">
                            <span>Role</span>
                            <RHFCustomSelect name={"role"} control={control} options={allowedRoles.map((role) => {
                                return {
                                    label: <Badge label={role} variant={role} />,
                                    value: role,
                                    displayLabel: role
                                }
                            })}/>
                        </label>
                    )}
                </div>
            </div>
        </SectionWrapper>
    );
};