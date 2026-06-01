import styles from "./EditUserForm.module.scss";
import {Controller, FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {zodResolver} from "@hookform/resolvers/zod"
import {
    UpdateUserRequestDto,
    UpdateUserRequestSchema,
    UploadFileDto
} from "@repo/shared";
import {useUpdateUserMutation} from "@frontend/api/API";
import {allowedRoles, extractErrorMessage, getDirtyValues} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {LinksSection} from "@frontend/components/sections";
import {
    CustomButton, CustomTextarea,
    RHFCustomInput,
    RHFCustomSelect, SingleImageUploader
} from "@frontend/components/inputs";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {Badge} from "@frontend/components/badges";
import {fmtDate} from "@frontend/utils/timeUtils";

type EditUserProps = {
    userId: string;
    user: UpdateUserRequestDto;
    isAdmin?: boolean;
}

export const EditUserForm = ({userId, user, isAdmin = false}: EditUserProps) => {

    // console.log("user: ", user);
    const navigate = useTypedNavigate();
    const location = useLocation();
    const from = location.state?.from || "/";
    const [updatedUserFn] = useUpdateUserMutation();

    const methods = useForm<UpdateUserRequestDto>({
        mode: "onChange",
        values: {
            username: user.username,
            role: user.role,
            avatar: user.avatar,
            // mods: [],
            links: user.links ?? []//allowedLinksType.map(type => ({ type, url: "" }))
        },
        resolver: zodResolver(UpdateUserRequestSchema)  as any
    });

    const {handleSubmit, control, formState: {dirtyFields}, getValues} = methods;

    const handleSendForm: SubmitHandler<UpdateUserRequestDto> = async(data) => {
        try {
            if (!userId) {
                toast.error("User Id is missing", {
                    autoClose: 3000
                })
                return;
            }
            console.log("Data: ", data);


            const formData = new FormData();
            console.log("getValues: ", getValues());

            const dirtyData = getDirtyValues(dirtyFields, getValues());

            console.log("dirtyData: ", dirtyData);
            if (dirtyData.username) formData.append("username", dirtyData.username);
            if (dirtyData.role) formData.append("role", dirtyData.role);
            if (dirtyData.links) {
                Object.values(dirtyData.links).map((link) => {
                    console.log("link: ", link.type);
                });

            }

            // берем все существующие ссылки из data
            const allLinks = data.links || [];

// формируем массив для отправки
            const linksToSend = allLinks.map((link, idx) => {
                const isDirty = dirtyFields.links?.[idx];
                if (isDirty) {
                    // если изменилось — берем новое значение
                    return {
                        type: link.type,
                        url: link.url
                    };
                }
                // если не изменилось — оставляем старое значение
                return {
                    type: link.type,
                    url: link.url // это старое значение из data.getValues()
                };
            });

// теперь отправляем все ссылки
            const validLinks = linksToSend.filter(link => link.url && link.url.trim() !== "");
            formData.append("links", JSON.stringify(validLinks));
            // if (dirtyData.mods) formData.append("mods", JSON.stringify(dirtyData.mods));
            const avatar = dirtyData.avatar as UploadFileDto | null | undefined;

            if (avatar) {
                if (avatar.isNew && avatar.fileObject instanceof File) {
                    // Новый локальный файл — реально нужно отправлять
                    formData.append("avatar", avatar.fileObject, avatar.fileObject.name);
                }
                // Если avatar.isNew === false, значит старый файл с сервера — не пересылаем
            } else if (dirtyFields.avatar && avatar === null) {
                // Пользователь удалил аватар
                formData.append("removeAvatar", "true");
            }

            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }


            // const updatedData = UserService.buildUserDtoForUpdate(data);

            const result = await updatedUserFn({userId: userId, data: formData}).unwrap();//dispatch(updateUser({userId: user?.id, data: createdData})).unwrap();

            toast.success(result.message, { autoClose: 3000 });

            navigate(-1);

        } catch (error: any) {
            console.error(error);
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast
                title="Ошибка при редактировании автора:"
                message={message}
            />, {
                autoClose: 3000
            });
        }
    }

    return (
        <section className={styles.formSection}>
            <FormProvider {...methods}>
                <div className={styles.header}>
                    <div className={styles.headerTitle}>
                        <Link className={styles.btn} to={from}>← Users</Link>
                        <h1>Edit Profile</h1>
                    </div>
                    <div className={styles.headerActions}>
                        <CustomButton className={styles.btn}>Discard</CustomButton>
                        <CustomButton type={'submit'} form={'edit_resource_form'} buttonType={"primary"}
                                      className={styles.btn}>Save Changes</CustomButton>
                    </div>
                </div>
                <form id={"edit_resource_form"} className={styles.editGrid}
                      onSubmit={handleSubmit(handleSendForm, (errors) => console.log("ОШИБКИ ВАЛИДАЦИИ:", errors))}>
                    <div className={styles.leftCol}>
                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Base Info</h2>
                            </div>
                            <div className={styles.sectionBody}>
                                <div className={styles.field}>
                                    <label className={styles.field__label} htmlFor="name">Name</label>
                                    <RHFCustomInput name={"username"} control={control}
                                        // rules={{required: {value: true, message: "Username is required"}}}
                                    />
                                </div>

                                {isAdmin && (
                                    <div className={styles.field}>
                                        <label className={styles.field__label} htmlFor="role">Role</label>
                                        <RHFCustomSelect name={"role"} control={control}
                                                         options={allowedRoles.map((role) => {
                                                             return {
                                                                 label: <Badge label={role} variant={role}/>,
                                                                 value: role,
                                                                 displayLabel: role
                                                             }
                                                         })}/>

                                    </div>
                                )}
                                {/*<div className={styles.row_2}>*/}
                                {/*    <div className={styles.field}>*/}
                                {/*        <label className={styles.field__label} htmlFor="devStatus">Dev*/}
                                {/*            Status</label>*/}
                                {/*        <RHFCustomSelect name={"devStatus"} control={control}*/}
                                {/*                         options={Object.values(EnumDevStatus).map((devStatus) => {*/}
                                {/*                             return {*/}
                                {/*                                 label: <Badge label={devStatus}*/}
                                {/*                                               variant={devStatus}/>,*/}
                                {/*                                 value: devStatus,*/}
                                {/*                                 displayLabel: devStatus*/}
                                {/*                             }*/}
                                {/*                         })}/>*/}
                                {/*    </div>*/}

                                {/*    <div className={styles.field}>*/}
                                {/*        <label className={styles.field__label} htmlFor="resourceType">Type</label>*/}
                                {/*        <RHFCustomSelect control={control} name={"type"}*/}
                                {/*                         disable={true}*/}
                                {/*                         options={Object.values(EnumResourceType).map((type) => {*/}
                                {/*                             return {*/}
                                {/*                                 value: type,*/}
                                {/*                                 label: type,*/}
                                {/*                                 displayLabel: type*/}
                                {/*                             }*/}
                                {/*                         })}/>*/}
                                {/*    </div>*/}

                                {/*</div>*/}


                                {/*<AuthorsSelectSection control={control} authors={usersData}/>*/}

                            </div>
                        </section>

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Avatar</h2>
                            </div>
                            <div className={styles.sectionBody}>
                                {/*<Controller*/}
                                {/*    name={"images"}*/}
                                {/*    render={({field}) => {*/}
                                {/*        return <MultipleImageUploader onChange={field.onChange} name={"images"}*/}
                                {/*                                      value={field.value}/>*/}
                                {/*    }}*/}
                                {/*/>*/}
                                <Controller
                                    name={"avatar"}
                                    render={({field}) => {
                                        // return <AvatarUploader onChange={field.onChange} />
                                        return <SingleImageUploader onChange={field.onChange} value={field.value} name={"avatar"}  isAvatar />
                                    }}
                                />
                            </div>

                        </section>

                        {/*<section className={styles.sectionCard}>*/}
                        {/*    <div className={styles.sectionHead}>*/}
                        {/*        <h2 className={styles.sectionTitle}>Resource details</h2>*/}
                        {/*    </div>*/}
                        {/*    <div className={styles.sectionBody}>*/}
                        {/*        {resource.type === "mod" && (*/}
                        {/*            <RowWrapper style={{display: "flex", flexWrap: "wrap"}}>*/}
                        {/*                <label htmlFor="">*/}
                        {/*                    <span>Mod loaders: </span>*/}
                        {/*                    <RHFCustomSelect multiple control={control} name={"modLoader"}*/}
                        {/*                                     options={Object.values(EnumModLoader).map((type) => {*/}
                        {/*                                         return {*/}
                        {/*                                             value: type,*/}
                        {/*                                             label: type,*/}
                        {/*                                             displayLabel: type*/}
                        {/*                                         }*/}
                        {/*                                     })}/>*/}
                        {/*                </label>*/}
                        {/*                <RHFCustomInput control={control} name={'javaVersion'} type={"number"}*/}
                        {/*                                title={"Min Java Version"} pos={"start"}/>*/}

                        {/*                <VersionsSelectSection control={control}/>*/}
                        {/*            </RowWrapper>*/}
                        {/*        )}*/}
                        {/*    </div>*/}
                        {/*</section>*/}

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Links</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <LinksSection />
                            </div>
                        </section>

                        {/*<section className={styles.sectionCard}>*/}
                        {/*    <div className={styles.sectionHead}>*/}
                        {/*        <h2 className={styles.sectionTitle}>Price</h2>*/}
                        {/*    </div>*/}

                        {/*    <div className={styles.sectionBody}>*/}
                        {/*        <PriceSection control={control}/>*/}
                        {/*    </div>*/}
                        {/*</section>*/}


                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Bio</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                {/*<DescriptionField control={control}/>*/}
                                <CustomTextarea control={control} name={'bio'} />
                            </div>
                        </section>
                    </div>
                    <aside className={styles.rightCol}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Status</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                {/*<div className={styles.field}>*/}
                                {/*    <label className={styles.field__label} htmlFor="resourceStatus">Resource*/}
                                {/*        Status</label>*/}
                                {/*    <RHFCustomSelect name={"resourceStatus"} control={control}*/}
                                {/*                     options={Object.values(EnumResourceStatus).map((resourceStatus) => {*/}
                                {/*                         return {*/}
                                {/*                             label: <Badge label={resourceStatus}*/}
                                {/*                                           variant={resourceStatus}/>,*/}
                                {/*                             value: resourceStatus,*/}
                                {/*                             displayLabel: resourceStatus*/}
                                {/*                         }*/}
                                {/*                     })}/>*/}
                                {/*</div>*/}

                                <ul className={styles.metaList}>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>ID: </span>
                                        <span className={styles.metaList__value}>{userId} </span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Created: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(user.createdAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Updated: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(user.updatedAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}></span>
                                        <span className={styles.metaList__value}></span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/*<div className={styles.sectionCard}>*/}
                        {/*    <div className={styles.sectionHead}>*/}
                        {/*        <h2 className={styles.sectionTitle}>Team</h2>*/}
                        {/*    </div>*/}

                        {/*    <div className={styles.sectionBody}>*/}
                        {/*        <TeamSection control={control} users={users ?? []}/>*/}
                        {/*    </div>*/}
                        {/*</div>*/}
                        <CustomButton type={'submit'} buttonType={"secondary"} className={styles.btn}>Save
                            changes</CustomButton>
                        <CustomButton className={styles.btn}>Discard</CustomButton>

                        <div className={`${styles.sectionCard} ${styles.dangerZone}`}>
                            <div className={`${styles.sectionHead}`}>
                                <h2 className={styles.sectionTitle__danger}>Danger zone</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Archive
                                    resource</CustomButton>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Delete
                                    resource</CustomButton>
                            </div>
                        </div>
                    </aside>
                </form>

            </FormProvider>
        </section>
    );
};