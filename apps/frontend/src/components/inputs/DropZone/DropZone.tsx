import styles from "./DropZone.module.scss";
import React from "react";

type DropZoneProps = {
    index: number; // куда вставлять
    onDragOver: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
    onDrop: (index: number) => void;
    isActive: boolean;
}


export const DropZone = React.memo(({ index, onDragOver, onDrop, isActive }: DropZoneProps) => {
    return (
        <div
            onDragOver={(e) => onDragOver(e, index)}
            onDrop={() => onDrop(index)}
            className={`${styles.dropZone} ${isActive ? styles.active : ""}`}
        />
    );
});