import styles from "./ProfileSocialLinks.module.scss";
import {useEffect, useState} from "react";
import {type SubmitHandler, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import {UserLinkDto} from "@repo/shared";
import { useUpdateUserLinksMutation } from "@frontend/api/API";
import {useAppSelector} from "@frontend/utils/customHooks";
import {allowedLinksType, extractErrorMessage, getSocialIconByType, urlReg} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications/CustomErrorToast/CustomErrorToast";
import {CustomButton} from "@frontend/components/inputs/CustomButton/CustomButton";
import {RHFCustomInput} from "@frontend/components/inputs/RHFCustomInput/RHFCustomInput";


type ProfileSocialLinksProps = {
    links: UserLinkDto[];
    isMyProfile: boolean;
}

type ProfileSocialLinksValue = {
    links: UserLinkDto[];
}

export const ProfileSocialLinks = ({links, isMyProfile}: ProfileSocialLinksProps) => {
    const [editMod, setEditMod] = useState<boolean>(false);
    const [updateLinksFn] = useUpdateUserLinksMutation();
    const {userData} = useAppSelector((state) => state.authReducer);
    const methods = useForm<ProfileSocialLinksValue>({
        mode: "onChange",
        defaultValues: {
            links: allowedLinksType.map(type => ({ type, url: "" }))
        }
    });

    const {control, handleSubmit, register, reset} = methods;

    useEffect(() => {
        if (links) {
            reset({
                links: allowedLinksType.map(type => {
                    const found = links?.find(l => l.type === type);
                    return { type, url: found?.url || "" };
                })
            })

        }
    }, [links])

    const handleUpdateLinks: SubmitHandler<ProfileSocialLinksValue> = async(data) => {
        try {
            if (!userData) {
                toast.error("User Id is missing", {
                    autoClose: 3000
                })
                return;
            }

            console.log("Data: ", data);

            const filteredLinks = data.links.filter(link => link.url && link.url.trim() !== "");

            // @ts-ignore
            const result = await updateLinksFn({id: userData?.id, dto: {links: filteredLinks}}).unwrap();//dispatch(updateUser({userId: user?.id, data: createdData})).unwrap();

            toast.success(result.message, { autoClose: 3000 });

            handleEditMode();

        } catch (error: any) {
            console.error(error);
            const message = extractErrorMessage(error);

            toast.error(<CustomErrorToast title={'Ошибка при обновлении ссылок'} message={message} />, {
                autoClose: 3000
            });
        }
    }

    const handleEditMode = () => {
        setEditMod(state => !state);
    }

    return (
        <section className={styles.card}>
            <header className={styles.header}>
                <h6>Social links</h6>
                {isMyProfile && (
                    editMod ?
                        (
                            <div style={{
                                display: "flex",
                                gap: "0.4rem"
                            }}>
                                <CustomButton  className={styles.btn}>View</CustomButton>
                                <CustomButton type={"submit"} form={"social-links-form"} className={styles.btn}>Update</CustomButton>
                            </div>
                        ) : (
                             <CustomButton onClick={handleEditMode} className={styles.btn}>Edit</CustomButton>
                        )
                )}
            </header>

            {editMod ? (
                <form id={"social-links-form"} onSubmit={handleSubmit(handleUpdateLinks)} className={styles.socialLinksEditMode}>
                    {allowedLinksType.map((link, index) => {
                        return (
                            <RHFCustomInput
                                key={link}
                                withSpan={true}
                                title={link}
                                name={`links.${index}.url`}
                                control={control}
                                hiddenName={`links.${index}.type`}
                                hiddenValue={link}
                                register={register}
                                rules={{
                                    pattern: {
                                        value: urlReg,
                                        message: "Incorrect url"
                                    }
                                }}
                            />
                        )
                    })}
                </form>
            ) : (
                <div className={styles.socialLinks}>
                    {(links.length > 0) ? (
                        links.map((link: UserLinkDto) => (
                            <a
                                key={link.type}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className={styles.socialLink}
                                aria-label={link.type}
                            >
                                {getSocialIconByType(link.type)}
                            </a>
                        ))
                    ) : (
                        <p className={styles.socialLinksEmpty}>Нет доступных ссылок</p>
                    )}
                </div>
            )}

        </section>
    );
};