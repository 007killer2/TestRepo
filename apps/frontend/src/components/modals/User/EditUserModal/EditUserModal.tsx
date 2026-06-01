import styles from "./EditUserModal.module.scss";
import {useEffect} from "react";
import {FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import {EnumUserRole, UpdateUserRequestDto, UserDto} from "@repo/shared";
import {useGetUserByIdQuery, useUpdateUserMutation} from "@frontend/api/API";
import {allowedRoles} from "@frontend/utils/utils";
import {createRemoteUploadedFile} from "@frontend/utils/fileUtils";
import {UserService} from "@frontend/services/userService";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, RHFCustomInput, RHFCustomSelect} from "@frontend/components/inputs";
import {Badge} from "@frontend/components/badges";



type EditUserModalProps = {
    user: UserDto;
    onClose: () => void;
}

export const EditUserModal = ({
                                  user, onClose
                              }: EditUserModalProps) => {

    //TODO: Done
    const {data: userData} = useGetUserByIdQuery({
        id: user.id
    })
    const [updatedUserFn] = useUpdateUserMutation();


    const methods = useForm<UpdateUserRequestDto>({
        defaultValues: {
            username: "",
            avatar: undefined,
            role: EnumUserRole.USER,
        },
        mode: "all",
        criteriaMode: "all"
    });
    const { control, handleSubmit: handleEditUserSubmit, reset, formState: {isValid} } = methods;

    useEffect(() => {
        if (userData) {
            console.log("USER: ", userData);

            reset({
                username: userData.username,
                avatar: userData.avatar
                    ? createRemoteUploadedFile(userData.avatar)
                    : undefined,
                role: userData.role,
            });
            // methods.trigger();
            console.log(methods.getValues());
        }
    }, [userData, reset]);

    const handleEditUser: SubmitHandler<UpdateUserRequestDto> = async(data) => {
        try {

            if (!user || !user.id) return;
            console.log("Data: ", data);

            const formData = new FormData();

            const updatedData = UserService.buildUserDtoForUpdate(data);

            console.log("updatedData: ", updatedData);

            const result = await updatedUserFn({userId: user?.id, data: formData}).unwrap();//dispatch(updateUser({userId: user?.id, data: createdData})).unwrap();

            toast.success(result.message, { autoClose: 3000 });
            onClose();

        } catch (error: any) {
            toast.error(<CustomErrorToast
                title="Ошибка при редактировании автора:"
                message={String(error.message)}
            />, {
                autoClose: 3000
            });
        }
    }

    console.log("User: ", user);

    return (
        <ModalComponent size={"lg"} title={"Edit User"} onClose={onClose}>
            <FormProvider {...methods} >
                <form onSubmit={handleEditUserSubmit(handleEditUser)} action="" className={styles.modalForm}>
                    <div className={styles.modalForm__Inputs}>
                        <div className={styles.editModalUserDetails}>

                            <RHFCustomInput name={"username"} control={control} withSpan={true} title={"Username"} rules={
                                {
                                    required: {
                                        value: true,
                                        message: "Username is required"
                                    }
                                }
                            }/>

                            <RHFCustomInput withSpan={true} name={"avatar"} control={control} title={"Avatar url"}/>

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
                        </div>

                        {/*<ModsSelectSection*/}
                        {/*    multiply={true} name={"mods"}*/}
                        {/*    mods={isModsSuccess ? modsData ?? [] : []}*/}
                        {/*    isModsSuccess={isModsSuccess}*/}
                        {/*/>*/}

                        {/*<div className={styles.editModalUserLinks}>*/}
                        {/*    <AccordionComponent title={"Links"} speed={2}>*/}
                        {/*        {allowedLinksType.map((link, index) => {*/}
                        {/*            return (*/}
                        {/*                <CustomInput*/}
                        {/*                    key={link}*/}
                        {/*                    withSpan={true}*/}
                        {/*                    title={link}*/}
                        {/*                    name={`links.${index}.url`}*/}
                        {/*                    control={control}*/}
                        {/*                    hiddenName={`links.${index}.type`}*/}
                        {/*                    hiddenValue={link}*/}
                        {/*                    register={register}*/}
                        {/*                    rules={{*/}
                        {/*                        pattern: {*/}
                        {/*                            value: urlReg,*/}
                        {/*                            message: "Incorrect url"*/}
                        {/*                        }*/}
                        {/*                    }}*/}
                        {/*                />*/}
                        {/*            )*/}
                        {/*        })}*/}
                        {/*    </AccordionComponent>*/}
                        {/*</div>*/}
                    </div>
                   <div className={styles.modalForm__footer}>
                       <CustomButton disabled={!isValid} title={"Edit user"} buttonType={"secondary"} type={"submit"}/>
                   </div>
                </form>
            </FormProvider>
        </ModalComponent>
    );
};