import styles from "./ModalComponent.module.scss";
import React, {type ReactNode, useEffect, useState} from "react";
import {CustomButton} from "@frontend/components/inputs";

type ModalSize = "sm" | "md" | "lg";

type ModalComponentProps = {
    title?: string;
    children: ReactNode;
    onClose: () => void;
    className?: string;
    size?: ModalSize;
};

export const ModalComponent = ({
                                   title = "Заголовок отсутствует",
                                   children,
                                   onClose,
                                   className,
                                   size = "sm"
                               }: ModalComponentProps) => {

    const [viewportHeight, setViewportHeight] = useState(window.innerHeight);

    useEffect(() => {
        const updateHeight = () => {
            setViewportHeight(window.innerHeight);
           // toast(window.innerHeight)
        };
        window.addEventListener('resize', updateHeight);
        return () => window.removeEventListener('resize', updateHeight);
    }, []);

    const stopPropagation = (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation();

    const getSize = () => {
        switch (size) {
            case "sm":
                return styles.modal__sm;
            case "md":
                return styles.modal__md;
            case "lg":
                return styles.modal__lg;
            default:
                return styles.modal__sm
        }
    }

    return (
        <div className={styles.modalBackdrop}
             style={{
                 height: viewportHeight
             }}
             // onClick={onClose}
        >
            <div className={`${styles.modal} ${getSize()} ${className ?? ""}`} onClick={stopPropagation}>
                <div className={styles.modalHeader}>
                    <h5 className={styles.modalTitle}>{title}</h5>
                    <CustomButton buttonType={"transparent"} className={styles.modalHeader__closeBtn} onClick={onClose} title={"x"}/>
                </div>
                <div className={styles.modalContent}>{children}</div>
            </div>
        </div>
    );
};
