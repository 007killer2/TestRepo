import styles from "./CreateUserModal.module.scss";
import {
    Controller,
    FormProvider,
    type SubmitHandler,
    useForm
} from "react-hook-form";
import {toast} from "react-toastify";
import type {CreateUserFormValues, UploadFileDto} from "@repo/shared";
import {useCreateAuthorMutation} from "@frontend/api/API";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, RHFCustomInput, RHFCustomSelect, SingleImageUploader} from "@frontend/components/inputs";
import {allowedRoles} from "@frontend/utils/utils";
import {Badge} from "@frontend/components/badges";


type CreateUserModalProps = {
    onClose: () => void;
}

// const getFreeLinks = (links: FieldArrayWithId<CreateUserRequestDto, "links", "id">[]) => {
//     const usedLinks = links.map((f: UserLinkDto) => f.type);
//     return allowedLinksType.find(c => !usedLinks.includes(c)) ?? null;
// }

export const CreateUserModal = ({onClose}: CreateUserModalProps) => {

    const [createUserFn] = useCreateAuthorMutation();

    //TODO: Done
    // const {data: modsData} = useGetAllModsQuery({populated: false,
    //     fields: getFields(FIELDS.modBase)//['id', 'modId', 'modName', 'images']
    // });

    const methods = useForm<CreateUserFormValues>({
        mode: "onChange",
        defaultValues: {
            username: "",
            role: "user",
            password: "",
            // avatar: null,
            // mods: [],
            // links: []
        }
    });

    const { control, handleSubmit,  formState: {isValid}} = methods;

    // const links = watch("links"); // массив ссылок
    // const selectedValues = links && links.map(link => link.type).filter(Boolean);
    // const { fields: fieldsLinks, append: appendLinks, remove: removeLinks } = useFieldArray({ control, name: "links" });


    const handleCreateUser: SubmitHandler<CreateUserFormValues> = async(data) => {
        try {
            console.log("Data: ", data);
            const formData = new FormData();

            formData.append("username", data.username);
            formData.append("role", data.role ?? "user");
            formData.append("password", data.password);

            // if (data.mods && data.mods?.length > 0) formData.append("mods", JSON.stringify(data.mods));
            // if (data.links && data.links?.length > 0) formData.append("links", JSON.stringify(data.links));

            const avatar = data.avatar as UploadFileDto | null | undefined;

            if (avatar) {
                if (avatar.isNew && avatar.fileObject instanceof File) {
                    const file = avatar.fileObject;
                    let filename = file.name;

                    // если имя без расширения — добавить его из MIME-типа
                    if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
                        const ext = file.type.split("/")[1] || "png";
                        filename = `${filename}.${ext}`;
                    }

                    formData.append("avatar", file, filename);
                }
            }

            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }

            const result = await createUserFn(formData).unwrap();

            toast.success(result.message, {
                autoClose: 3000
            });

            onClose();

        } catch (error: any) {
            toast.error(<CustomErrorToast
                title="Ошибка при создании автора:"
                message={String(error.message)}
            />, {
                autoClose: 3000
            });
        }
    }


    // const addBlockLink = () => {
    //
    //     const freeLink = getFreeLinks(fieldsLinks)
    //     if (!freeLink) return; // все валюты уже добавлены
    //
    //     appendLinks(getDefaultLink(freeLink));
    // };

    return (
        <ModalComponent size={"md"} onClose={onClose} title={"Create user"}>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleCreateUser)} action="" className={styles.modalForm}>
                    <div className={styles.modalForm__Inputs}>
                        <div className={styles.createModalUserDetails}>
                            {/*<AvatarUploader />*/}

                            {/*<Controller*/}
                            {/*    name={"avatar"}*/}
                            {/*    render={({field}) => {*/}
                            {/*        // return <AvatarUploader onChange={field.onChange} />*/}
                            {/*        return <AvatarUploader onChange={field.onChange}  />*/}
                            {/*    }}*/}
                            {/*/>*/}

                            <Controller
                                name={"avatar"}
                                render={({field}) => {
                                    // return <AvatarUploader onChange={field.onChange} />
                                    return <SingleImageUploader onChange={field.onChange} value={field.value} name={"avatar"}  />
                                }}
                            />

                            <RHFCustomInput control={control} name={"username"} title={"Username"}
                                         rules={{
                                             required: {
                                                 value: true,
                                                 message: "Username is required"
                                             }
                                         }}/>

                            <RHFCustomInput control={control} name={"password"} title={"Password"}
                                            rules={{
                                                required: {
                                                    value: true,
                                                    message: "Password is required"
                                                }
                                            }}/>

                            {/*<RHFCustomInput control={control} name={"avatar"} title={"Avatar url"}/>*/}


                            <label htmlFor="role" className={styles.createModalUserDetailsRole}>
                                <span>Role</span>
                                <RHFCustomSelect
                                    control={control}
                                    name={"role"}
                                    options={allowedRoles.map((role) => {
                                        return {
                                            value: role,
                                            label: <Badge label={role} variant={role} />,//<RoleBadge role={role}/>,
                                            displayLabel: role
                                        }
                                    })}/>
                            </label>
                        </div>

                        {/*<div className={styles.createModalUserLinks}>*/}

                        {/*    <AccordionComponent title={"Links"} speed={2}>*/}
                        {/*        {fieldsLinks.map((field, index) => (*/}
                        {/*            <LinkAdder*/}
                        {/*                key={field.id}*/}
                        {/*                index={index}*/}
                        {/*                remove={removeLinks}*/}
                        {/*                control={control}*/}
                        {/*                selectedValues={selectedValues!}*/}
                        {/*                allOptions={allowedLinksType}*/}
                        {/*            />*/}
                        {/*        ))*/}
                        {/*        }*/}
                        {/*        <CustomButton disabled={!Boolean(getFreeLinks(fieldsLinks))} title={"+ Add link"}*/}
                        {/*                      onClick={addBlockLink}/>*/}
                        {/*    </AccordionComponent>*/}

                        {/*</div>*/}

                        {/*<ModsSelectSection name={"mods"} multiply={true} mods={modsData}/>*/}
                    </div>

                   <div className={styles.modalFooter}>
                       <CustomButton disabled={!isValid} type={"submit"} title={"Create"}/>
                   </div>
                </form>
            </FormProvider>
        </ModalComponent>
    );
};