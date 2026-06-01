import styles from "./ExpandableText.module.scss";
import React, {useState} from "react";
import {CustomButton} from "@frontend/components/inputs";


type ExpandableTextProps = {
    textClass?: string;
    maxHeight: number;
    children?: React.ReactNode;
}

export const ExpandableText = ({textClass = "", maxHeight = 100, children }: ExpandableTextProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const toggleExpand = () => {
        setIsExpanded(!isExpanded);
    };
    // const formattedContent = sanitizeAndFormatText(text);

    return (
        <div className={styles.expandableTextContainer}>
            <div
                className={`${textClass} ${isExpanded ? styles.expandableText : ""}`}
                style={{ maxHeight: isExpanded ? "100%" : `${maxHeight}px` }}>
                {children}
            </div>
            {/*<button onClick={toggleExpand} className={styles.expandBtn}>*/}
            {/*    {isExpanded ? "Скрыть" : "Раскрыть полностью"}*/}
            {/*</button>*/}
            <CustomButton className={styles.expandBtn} title={isExpanded ? "Скрыть" : "Раскрыть полностью"} onClick={toggleExpand}/>
        </div>
    );
}