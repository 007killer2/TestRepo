import styles from "./TeamAdder.module.scss";
import {Control, Controller, UseFieldArrayRemove, useFormContext, useWatch} from "react-hook-form";
import {EnumResourceRole, ResourceDto, UserDto} from "@repo/shared";
import {CustomButton, RHFCustomSelect} from "@frontend/components/inputs";
import {Badge, EntityBadge} from "@frontend/components/badges";
import {AvatarCircle} from "@frontend/components/ui";
import {DeleteIcon} from "@frontend/components/icons";
import {Select} from "@frontend/components/inputs/TestSelector/TestSelector";

type TeamAdderProps = {
    index: number;
    remove: UseFieldArrayRemove;
    control: Control<any>;
    users: UserDto[];
}

export const TeamAdder = ({index, remove, control, users}: TeamAdderProps) => {
    const authors = useWatch({
        control,
        name: "authors"
    });

    const ownerExists = authors?.some(
        (author: { role: string }, i: number) => author?.role === "owner" && i !== index
    );

    const selectedUserIds: string[] = authors
            ?.filter((_: unknown, i: number) => i !== index)
            .map((author: { user: string }) => author?.user)
        ?? [];

    const filteredUsers = users.filter(user => !selectedUserIds.includes(user.id));

    const filteredRoles = ownerExists
        ? Object.values(EnumResourceRole).filter(role => role !== "owner")
        : Object.values(EnumResourceRole);

    return (
        <div className={styles.teamAdder}>
            {/*<RHFCustomSelect*/}
            {/*    options={filteredUsers.map(user => ({*/}
            {/*        label: (*/}
            {/*            <EntityBadge*/}
            {/*                image={<AvatarCircle avatarSize="small" avatar={user.avatar} />}*/}
            {/*                title={user.username}*/}
            {/*                subtitle={<Badge variant={user.role} label={user.role} />}*/}
            {/*            />*/}
            {/*        ),*/}
            {/*        value: user.id,*/}
            {/*        displayLabel: user.username*/}
            {/*    }))}*/}
            {/*    name={`authors.${index}.user`}*/}
            {/*    control={control}*/}
            {/*/>*/}

            <Controller name={`authors.${index}.user`} control={control}
                        render={({ field, fieldState }) => (
                            <Select
                                value={field.value ?? []}
                                searchable

                                onChange={field.onChange}
                                options={filteredUsers.map((el) => {
                                    return {
                                        label: el.username,
                                        value: el.id
                                    }
                                })} error={fieldState.error?.message} />
                        )}
            />

            {/*<RHFCustomSelect*/}
            {/*    options={filteredRoles.map(item => ({ label: item, value: item }))}*/}
            {/*    name={`authors.${index}.role`}*/}
            {/*    control={control}*/}
            {/*/>*/}
            <Controller name={`authors.${index}.role`} control={control}
                        render={({ field, fieldState }) => (
                            <Select
                                value={field.value ?? []}
                                onChange={field.onChange}
                                options={filteredRoles.map(item => ({ label: item, value: item }))}

                                error={fieldState.error?.message} />
                        )}
            />

            <CustomButton buttonType="danger" onClick={() => remove(index)}>
                <DeleteIcon />
            </CustomButton>
        </div>
    );
};