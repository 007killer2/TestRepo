import styles from "./TeamSection.module.scss";
import {type Control, useFieldArray} from "react-hook-form";
import {EnumResourceRole, UserDto} from "@repo/shared";
import {CustomButton, TeamAdder} from "@frontend/components/inputs";

type TeamSectionProps = {
    control: Control<any>;
    users: UserDto[],
}

export const TeamSection = ({control, users}: TeamSectionProps) => {
    const {fields: fieldsTeam, append: appendTeam, remove: removeTeam} = useFieldArray({
        control,
        name: "authors"
    });

    const handleAddBlock = () => {
        appendTeam({
            user: "", role: EnumResourceRole.CONTRIBUTOR
        })
    }

    console.log("usersTeam: ", users);

    return (
        <div className={styles.teamSection}>
            {fieldsTeam.map((field, index) => (
                <label key={field.id} htmlFor="team" className={styles.teamSection__label}>
                    <TeamAdder
                        control={control}
                        key={field.id}
                        // field={field}
                        index={index}
                        // update={update}
                        remove={removeTeam}
                        users={users}
                    />
                </label>
            ))}

            <CustomButton  buttonType="primary" title={"+"} onClick={handleAddBlock}/>
        </div>
    );
};