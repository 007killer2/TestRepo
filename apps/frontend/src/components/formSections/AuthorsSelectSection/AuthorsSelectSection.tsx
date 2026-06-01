import styles from "./AuthorsSelectSection.module.scss";
import {type Control, useFormContext} from "react-hook-form";
import {FullResourceDto, UserDto} from "@repo/shared";
import {Badge, EntityBadge} from "@frontend/components/badges";
import {RHFCustomSelect} from "@frontend/components/inputs";
import {AvatarCircle} from "@frontend/components/ui";

type AuthorsSectionProps = {
    control: Control<any>,
    authors?: UserDto[],
}

export const AuthorsSelectSection = ({control, authors}: AuthorsSectionProps) => {
    const {formState: {errors}} = useFormContext<FullResourceDto>();
    // const {data: authors, isSuccess: isAuthorsSuccess} = useGetAllUsersQuery({populated: false});
    return (
        <div className={styles.form__additionData}>
            <label style={{width: "100%"}} htmlFor="authors">
                <span>Author</span>
                {authors?.length && authors?.length > 0 && (
                    <RHFCustomSelect
                        name="authors"
                        // placeholder="Authors"
                        // usePortal={true}

                        multiple={true}
                        control={control}
                        maxSelected={10}
                        // rules={{
                        //     required: {
                        //         value: true,
                        //         message: "At least 1 author must be selected."
                        //     }
                        // }}
                        options={authors.map((author) => ({
                            label:<EntityBadge
                                image={<AvatarCircle avatarSize="small" avatar={author.avatar} />}
                                title={author.username}
                                subtitle={<Badge variant={author.role} label={author.role} />}
                            />,//author.username, // показываем имя
                            value: author.id,      // сохраняем id
                            displayLabel: author.username
                        }))}
                    />
                )}
                {errors.authors && (
                    <p>
                        {errors.authors.message}
                    </p>
                )}
            </label>
        </div>
    );
};