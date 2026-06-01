import styles from "./AccordionComponent.module.scss";
import {useAccordion} from "./useAccordion";
import {CustomButton} from "@frontend/components/inputs";
import {ReactNode} from "react";

type AccordionComponentProps = {
    title: string;
    children: ReactNode;
    speed?: number;
    accordionClassName?: string;
    contentClassName?: string;
    contentInnerClassName?: string;
    isDefaultOpen?: boolean;
}

export const AccordionComponent = ({title, speed = 2, children, accordionClassName = "", contentClassName = "", contentInnerClassName = "", isDefaultOpen = false}: AccordionComponentProps) => {
    const {  toggle, contentRef } = useAccordion(speed, isDefaultOpen);

    return (
        <div
            className={`${styles.accordion} ${accordionClassName}`}
        >
            <CustomButton
                className={styles.accordion__header}
                onClick={toggle}
                buttonType="transparent"
            >
                {title}
            </CustomButton>
            <div ref={contentRef} className={`${styles.accordion__content} ${contentClassName}`}>
                <div className={`${styles.accordion__contentInner} ${contentInnerClassName}`}>{children}</div>
            </div>
        </div>
    );
};