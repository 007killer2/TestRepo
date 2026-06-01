import styles from "./DeleteResourceModal.module.scss";
import {ModalContextType, useModal} from "@frontend/context";
import {useDeleteResourceMutation} from "@frontend/api/API";
import {useState} from "react";
import {extractErrorMessage} from "@frontend/utils/utils";
import {toast} from "react-toastify";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, CustomInput} from "@frontend/components/inputs";


type DeleteResourceModalProps = {

    closeModal: ModalContextType["closeModal"];
    resourceInfo: {
        id: string;
        slug: string;
        name: string;
        contents: {
            title: string;
        }[]
    }
}
export const DeleteResourceModal = ({ closeModal, resourceInfo }: DeleteResourceModalProps) => {
    const { openModal } = useModal();
    const [deleteModFn] = useDeleteResourceMutation();

    const [forceDelete, setForceDelete] = useState(false);

    const handleYesClick = async () => {
        try {
            // Есть контент и нет forceDelete — ошибка
            console.log("resourceInfo.contents.length > 0: ", resourceInfo.contents.length > 0);
            console.log("forceDelete: ", forceDelete);
            if (resourceInfo.contents.length > 0 && !forceDelete) {
                openModal("otherModal", {
                    title: "Ошибка удаления мода",
                    content: (
                        <div>
                            <p>Данный мод не может быть удалён, так как содержит контент:</p>
                            <ul>
                                {resourceInfo.contents.map((el) => (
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
            if (resourceInfo.contents.length > 0 && forceDelete) {
                openModal("confirmDeleteModal", {
                    title: "Подтверждение удаления",
                    message: (
                        <>
                            <p>
                                Вы действительно хотите принудительно удалить мод{" "}
                                <strong>{resourceInfo.name}</strong>?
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
            id: resourceInfo.id,
            forceDelete,
        }).unwrap();

        toast.success(
            `Resource: ${resourceInfo.name} [${result.deletedResourceId}] успешно удалён!`,
            { autoClose: 3000 }
        );
        closeModal(2);
    };

    return (
        <ModalComponent onClose={closeModal} title="Удаление ресурса">
            <div className={styles.deleteModal}>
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
