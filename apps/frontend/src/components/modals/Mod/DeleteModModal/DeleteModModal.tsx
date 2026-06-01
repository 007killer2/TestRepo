import styles from "./DeleteModModal.module.scss";
import {toast} from "react-toastify";
import {useState} from "react";
import {ModalContextType, useModal} from "@frontend/context";
import {useDeleteModMutation} from "@frontend/api/API";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, CustomInput} from "@frontend/components/inputs";

type DeleteModModalProps = {

    closeModal: ModalContextType["closeModal"];
    modInfo: {
        id: string;
        modId: string;
        modName: string;
        contents: {
           title: string;
        }[]
    }
}
export const DeleteModModal = ({ closeModal, modInfo }: DeleteModModalProps) => {
    const { openModal } = useModal();
    const [deleteModFn] = useDeleteModMutation();

    const [forceDelete, setForceDelete] = useState(false);

    const handleYesClick = async () => {
        try {
            // Есть контент и нет forceDelete — ошибка
            console.log("modInfo.contents.length > 0: ", modInfo.contents.length > 0);
            console.log("forceDelete: ", forceDelete);
            if (modInfo.contents.length > 0 && !forceDelete) {
                openModal("otherModal", {
                    title: "Ошибка удаления мода",
                    content: (
                        <div>
                            <p>Данный мод не может быть удалён, так как содержит контент:</p>
                            <ul>
                                {modInfo.contents.map((el) => (
                                    <li key={el.title}>{el.title}</li>
                                ))}
                            </ul>
                            <p>Используйте флаг «Принудительное удаление», если уверены.</p>
                        </div>
                    ),
                });
                return;
            }

            // Есть контент и forceDelete = true → запрашиваем подтверждение
            if (modInfo.contents.length > 0 && forceDelete) {
                openModal("confirmDeleteModal", {
                    title: "Подтверждение удаления",
                    message: (
                        <>
                            <p>
                                Вы действительно хотите принудительно удалить мод{" "}
                                <strong>{modInfo.modName}</strong>?
                            </p>
                            <p>Это приведёт к удалению всего связанного контента.</p>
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
                <CustomErrorToast title="Ошибка удаления мода:" message={message} />,
                { autoClose: 3000 }
            );
        }
    };

    const performDelete = async () => {
        const result = await deleteModFn({
            id: modInfo.id,
            forceDelete,
        }).unwrap();

        toast.success(
            `Мод: ${result.deletedResourceId} [${result.deletedResourceId}] успешно удалён!`,
            { autoClose: 3000 }
        );
        closeModal();
    };

    return (
        <ModalComponent onClose={closeModal} title="Удаление мода">
            <div className={styles.deleteModModal}>
                <p>Вы уверены, что хотите удалить этот мод?</p>

                <CustomInput
                    type="checkbox"
                    title="Принудительное удаление"
                    name="forceDelete"
                    checked={forceDelete}
                    onChange={() => setForceDelete(!forceDelete)}
                />

                <div className={styles.buttons}>
                    <CustomButton title="Да" onClick={handleYesClick} buttonType="danger" />
                    <CustomButton title="Нет" onClick={() => closeModal()} buttonType="primary" />
                </div>
            </div>
        </ModalComponent>
    );
};
