import styles from "./DependenciesAdder.module.scss";
import {useEffect} from "react";
import {
    type Control,
    type UseFieldArrayRemove, useFormContext, useWatch,
    // type UseFieldArrayUpdate
} from "react-hook-form";
import {
    CreateResourceRequestDto,
    EnumRelationType,
    EnumResourceType,
    EnumSourceType
} from "@repo/shared";
import {CustomButton, RHFCustomInput, RHFCustomSelect} from "@frontend/components/inputs";
import {DeleteIcon} from "@frontend/components/icons";

type DependenciesAdderProps = {
    index: number;
    remove: UseFieldArrayRemove;
    control: Control<any>;
}

export const DependenciesAdder = ({
                                      index,
                                      remove,
                                      control
}: DependenciesAdderProps) => {
    const {unregister, formState: { errors }} = useFormContext<CreateResourceRequestDto>();

    // useWatch работает эффективнее, чем watch из контекста,
// так как не вызывает ререндер всей формы
    const currentSourceType = useWatch({
        control,
        name: `relations.${index}.sourceType`
    });

    // Следим за типом источника
    useEffect(() => {
        if (currentSourceType === EnumSourceType.INTERNAL) {
            // Убираем поле полностью из стейта и валидации
            unregister(`relations.${index}.externalUrl`);
        } else if (currentSourceType === EnumSourceType.EXTERNAL) {
            // Убираем поля интренала
            unregister(`relations.${index}.resourceId`);
            unregister(`relations.${index}.resourceType`);
        } else if (currentSourceType === EnumSourceType.RAW) {
            // Если тип RAW, чистим всё специфичное
            unregister(`relations.${index}.externalUrl`);
            unregister(`relations.${index}.resourceId`);
            unregister(`relations.${index}.resourceType`);
        }
    }, [currentSourceType, index, unregister]);

    const currentRelationErrors = (errors.relations as any)?.[index];

    const getFieldError = (fieldName: string) => {
        return currentRelationErrors?.[fieldName];
    };

    // const getFieldError = (fieldName: string) => {
    //     return errors.relations?.[index]?.[fieldName];
    // };


    const hasCardErrors = !!currentRelationErrors;

    return (
        <div className={`${styles.relationCard} ${hasCardErrors ? styles.error : ""}`}>
            <div className={styles.relationBody}>
                <div className={styles.relationGrid}>
                    <div className={`${styles.input_group}  ${getFieldError("sourceType") ? styles.error : ""}`}>
                        <label>Source</label>
                        <RHFCustomSelect
                            control={control}
                            name={`relations.${index}.sourceType`}
                            options={Object.values(EnumSourceType).map((type) => {
                                return {
                                    label: type,
                                    value: type,
                                    displayLabel: type
                                }
                            })}
                        />
                        {getFieldError("sourceType") && (
                            <span className={styles.error_msg}>
                                {getFieldError("sourceType")?.message}
                            </span>
                        )}
                    </div>
                    <div className={styles.input_group}>
                        <label>Relation</label>
                        <RHFCustomSelect
                            control={control}
                            name={`relations.${index}.relationType`}
                            options={Object.values(EnumRelationType).map((type) => {
                                return {
                                    label: type,
                                    value: type,
                                    displayLabel: type
                                }
                            })}
                        />
                    </div>
                    <div className={`${styles.input_group} ${styles.span_2}`}>
                        <label>Dependency Name</label>
                        <RHFCustomInput
                            name={`relations.${index}.name`}
                            control={control}
                            placeholder={"e.g. luckperms"}
                            pos={"start"}
                        />
                    </div>

                    <div className={`${styles.input_group} ${styles.span_2}`}>
                        <label>Version range</label>
                        <RHFCustomInput
                            name={`relations.${index}.versionRange`}
                            control={control}
                            placeholder={"e.g. >=1.0.5"}
                            pos={"start"}
                        />
                    </div>

                    <div className={`${styles.input_group} ${styles.span_2}`}>
                        <label>Reason</label>
                        <RHFCustomInput
                            name={`relations.${index}.reason`}
                            control={control}
                            placeholder={"e.g. API"}
                            pos={"start"}
                        />
                    </div>
                </div>

                {currentSourceType === "INTERNAL" && (
                    <div className={`${styles.rel_footer} ${styles.internal}`}>
                        <div className={styles.footer_grid}>
                            <div className={styles.input_group}>
                                <label>Resource ID</label>
                                <RHFCustomInput
                                    name={`relations.${index}.resourceId`}
                                    control={control}
                                    placeholder={"UUID"}
                                    pos={"start"}
                                />
                            </div>
                            <div className={styles.input_group}>
                                <label>Resource Type</label>
                                <RHFCustomSelect
                                    control={control}
                                    name={`relations.${index}.resourceType`}
                                    options={Object.values(EnumResourceType).map((type) => {
                                        return {
                                            label: type,
                                            value: type,
                                            displayLabel: type
                                        }
                                    })}/>
                            </div>
                        </div>
                    </div>
                )}

                {currentSourceType === "EXTERNAL" && (
                    <div className={`${styles.rel_footer} ${styles.external}`}>
                        <div className={styles.footer_grid}>
                            <div className={styles.input_group}>
                                <label>External Url</label>
                                <RHFCustomInput
                                    name={`relations.${index}.externalUrl`}
                                    control={control}
                                    placeholder="external Url..."

                                    // rules={{required: "Mod ID is required"}}
                                />
                            </div>
                            <div className={styles.input_group}>
                                <label>Resource Type</label>
                                <RHFCustomSelect
                                    control={control}
                                    name={`relations.${index}.resourceType`}
                                    options={Object.values(EnumResourceType).map((type) => {
                                        return {
                                            label: type,
                                            value: type,
                                            displayLabel: type
                                        }
                                    })}/>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            {/*<CustomButton onClick={() => remove(index)} className={styles.btn_delete}>&times;</CustomButton>*/}
            <CustomButton  onClick={() => remove(index)} className={styles.btn_delete}  buttonType="danger">
                <DeleteIcon />
            </CustomButton>
        </div>
    );
};