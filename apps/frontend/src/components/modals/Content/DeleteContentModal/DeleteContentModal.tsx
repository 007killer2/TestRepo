import styles from "./DeleteContentModal.module.scss";
import {toast} from "react-toastify";
import {ModalContextType} from "@frontend/context";
import {useDeleteContentMutation} from "@frontend/api/API";
import {extractErrorMessage} from "@frontend/utils/utils";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton} from "@frontend/components/inputs";
import {CustomErrorToast} from "@frontend/components/notifications";


type DeleteContentModalProps = {
    closeModal: ModalContextType["closeModal"];
    contentInfo: {
        id: string;
        title: string;
        modId: string;
    }
}

export const DeleteContentModal = ({closeModal, contentInfo}: DeleteContentModalProps) => {
   // const {openModal} = useModal();
    const [deleteContentFn] = useDeleteContentMutation();
    const handleYesClick = async () => {
        console.log("modInfo: ", contentInfo);
        try {
            const result = await deleteContentFn({contentId: contentInfo.id}).unwrap();
            console.log("result: ", result);
            toast.success(`Контент: ${result.deletedContentId}  успешно удален!`, {
                autoClose: 3000
            });
            closeModal(2);
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(
                <CustomErrorToast title={'Ошибка удаления контента'} message={message} />,
                { autoClose: 3000 }
            );
            console.error("Error: ", error);
        }
    }

    const handleNoClick = () => {
        closeModal(2);
    }

    return (
        <ModalComponent onClose={closeModal} title={"Delete mod"}>
            <div className={styles.deleteModModal}>
                <p>Вы уверены, что хотите удалить этот мод?</p>
                <CustomButton title={"Yes"} onClick={handleYesClick} buttonType={"danger"} />
                <CustomButton title={"No"} onClick={handleNoClick} buttonType={"primary"} />
            </div>
        </ModalComponent>
    );
};