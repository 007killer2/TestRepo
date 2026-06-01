import styles from "./ConfirmModal.module.scss";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton} from "@frontend/components/inputs";
import {ReactNode} from "react";

type ConfirmModalProps = {
    title?: string;
    message: string | ReactNode;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
}

export const ConfirmModal = ({
                                 title = "Подтверждение",
                                 message,
                                 onConfirm,
                                 onCancel,
                                 confirmText = "Да",
                                 cancelText = "Отмена",
                             }: ConfirmModalProps) => {
    return (
        <ModalComponent onClose={onCancel} title={title}>
            <div className={styles.message}>{message}</div>

            <div className={styles.actions}>
                <CustomButton
                    title={confirmText}
                    buttonType="danger"
                    onClick={onConfirm}
                />
                <CustomButton
                    title={cancelText}
                    buttonType="primary"
                    onClick={onCancel}
                />
            </div>
        </ModalComponent>
    );
};