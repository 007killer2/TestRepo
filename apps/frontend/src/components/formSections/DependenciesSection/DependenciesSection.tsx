import styles from "./DependenciesSection.module.scss";
import {type Control, useFieldArray} from "react-hook-form";
import {EnumRelationType, EnumSourceType} from "@repo/shared";
import {CustomButton, DependenciesAdder} from "@frontend/components/inputs";

type DependenciesSectionProps = {
    control: Control<any>;
}

export const DependenciesSection = ({control}: DependenciesSectionProps) => {
    const {fields: fieldsDep, append: appendDep, remove: removeDep} = useFieldArray({
        control,
        name: "relations"
    });

    const handleAddBlock = () => {
        appendDep({
            relationType: EnumRelationType.REQUIRED,
            sourceType: EnumSourceType.RAW,
        })
    }

    return (
       <div className={styles.dependenciesSection}>
           {fieldsDep.map((field, index) => (
               <label key={field.id} htmlFor="relations">
                   <DependenciesAdder
                       control={control}
                       key={field.id}
                       // field={field}
                       index={index}
                       // update={update}
                       remove={removeDep}
                   />
               </label>
           ))}

           <CustomButton className={styles.addRelationBtn} buttonType="primary" title={"+ Add dep"} onClick={handleAddBlock}/>
       </div>
    );
};