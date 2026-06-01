import styles from "./ModsSelectSection.module.scss";
import {useFormContext} from "react-hook-form";
import type {ContentDto, ResourceDto} from "@repo/shared";
import {EntityBadge} from "@frontend/components/badges";
import {RHFCustomSelect} from "@frontend/components/inputs";
import {CardImage} from "@frontend/components/resource";
import {AvatarCircle} from "@frontend/components/ui";

type ModsSelectSectionProps = {
    multiply?: boolean;
    mods?: ResourceDto[] | {
        id: string;
        name: string;
        slug: string;
        images: string[];
    }[],
    name?: string;
}

export const ModsSelectSection = ({mods, multiply = false, name = "resourceId"}: ModsSelectSectionProps) => {
    const {control} = useFormContext<ContentDto>()
    // const {data: mods, isSuccess: isModsSuccess} = useGetAllModsQuery({populated: false});

    return (
        <div className={styles.form__additionData}>
            <label style={{width: "100%"}} htmlFor={name}>
                <span>Mod</span>
                <RHFCustomSelect
                    name={name}
                    multiple={multiply}
                    control={control}
                    maxSelected={-1}
                    options={(mods ?? []).map((mod) => ({
                        label:
                            // <ModBadge mod={{
                            //     modName: mod.name ?? "",
                            //     modId: mod.slug ?? "",
                            //     modImage: mod.images.length > 0 && Array.isArray(mod.images) ? mod.images[0] : ""
                            // }}/>
                            <EntityBadge
                                image={<AvatarCircle avatarSize={'small'} avatar={mod.images[0]} />}
                                title={mod.name}
                                subtitle={mod.slug}
                            />
                        ,
                        value: mod.id,      // сохраняем id
                        displayLabel: mod.name
                    }))}
                />

            </label>
        </div>
    );
};