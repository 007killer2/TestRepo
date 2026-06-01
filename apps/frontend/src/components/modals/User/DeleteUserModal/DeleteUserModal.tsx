import styles from "./DeleteUserModal.module.scss";
import {useState} from "react";
import {toast} from "react-toastify";
import {ModalContextType, useModal} from "@frontend/context";
import {useDeleteAuthorMutation} from "@frontend/api/API";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, CustomInput} from "@frontend/components/inputs";

type DeleteUserModalProps = {
    closeModal: ModalContextType["closeModal"];
    userInfo: {
        id: string;
        username: string;
        role: string;
        mods: {
            modId: string;
        }[]
    }
}

export const DeleteUserModal = ({closeModal, userInfo}: DeleteUserModalProps) => {
    const {openModal} = useModal();

    const [deleteAuthorFn] = useDeleteAuthorMutation();

    const [forceDelete, setForceDelete] = useState<boolean>(false);

    const handleYesClick = async () => {
        try {
            if (userInfo.mods.length > 0 && !forceDelete) {
                openModal(
                    "otherModal",
                    {
                        content: (
                            <div>
                                <p>Данный пользователь не может быть удален, так как он имеет привязанные к нему моды: </p>
                                <ul>
                                    {userInfo.mods.map((el) => {
                                        return <li key={el.modId}>
                                            <p>{el.modId}</p>
                                        </li>
                                    })}
                                </ul>
                            </div>
                        ),
                        title: "Ошибка удаления пользователя"
                    }
                )
                return;
            }

            // Есть контент и forceDelete = true → запрашиваем подтверждение
            if (userInfo.mods.length > 0 && forceDelete) {
                openModal("confirmDeleteModal", {
                    title: "Подтверждение удаления",
                    message: (
                        <>
                            <p>
                                Вы действительно хотите принудительно удалить пользователя{" "}
                                <strong>{userInfo.username}</strong>?
                            </p>
                            <p>Это приведёт к удалению всех связанных с ним модов.</p>
                            <p><strong>Это действие необратимо!!!</strong></p>
                        </>
                    ),
                    confirmText: "Удалить",
                    cancelText: "Отмена",
                    onConfirm: async () => {
                        await performDelete();
                        closeModal();
                    },

                    onCancel: () => {
                        closeModal()
                    }
                });
                return;
            }

            await performDelete();
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(
                <CustomErrorToast title="Ошибка удаления пользователя:" message={message} />,
                { autoClose: 3000 }
            );
        }
    };

    const performDelete = async () => {
        const result = await deleteAuthorFn({id: userInfo.id, forceDelete: forceDelete}).unwrap();
        toast.success(`Пользователь: ${result.deletedUserId}  успешно удален!`, {
            autoClose: 3000
        });
        closeModal();
    };


    const handleNoClick = () => {
        closeModal();
    }

    const handleForceChange = () => {
        setForceDelete(!forceDelete);
    }

    return (
        <ModalComponent onClose={closeModal} title={"Delete user"}>
            <div className={styles.deleteUserModal}>
                <p>Вы уверены, что хотите удалить этот мод?</p>
                <CustomInput type={"checkbox"} title={"Принудительное удаление"} name={"forceDelete"} checked={forceDelete} onChange={handleForceChange} />
                <CustomButton title={"Yes"} onClick={handleYesClick} buttonType={"danger"} />
                <CustomButton title={"No"} onClick={handleNoClick} buttonType={"primary"} />
            </div>
        </ModalComponent>
    );
};