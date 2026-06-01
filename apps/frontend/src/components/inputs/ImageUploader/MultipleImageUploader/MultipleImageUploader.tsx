import styles from "./MultipleImageUploader.module.scss";
import React, {useRef} from "react";
import type {UploadFileDto} from "@repo/shared";
import {checkFileSize, createLocalUploadedFile} from "@frontend/utils/fileUtils";
import {useModal} from "@frontend/context";
import {CropModal} from "@frontend/components/modals";
import {CustomButton, UploadProps} from "@frontend/components/inputs";
import {DeleteIcon, EditIcon} from "@frontend/components/icons";

// type MultipleImageUploaderProps = {
//     value: UploadedFile[];
//     onChange?: (files: UploadedFile[]) => void;
//     maxSizeMB?: number;
// }

export const MultipleImageUploader: React.FC<UploadProps> = ({
                                                                                name,
                                                                                value, // Array of UploadedFile (Requirement 5)
                                                                                onChange,
                                                                                maxFileSizeMB = 5,
                                                                                label,
                                                                            }) => {
    const { openModal, closeModal } = useModal();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadedFiles = Array.isArray(value) ? value : (value ? [value] : []);

    // --- File Handling (Requirement 1) ---
    const handleFiles = (files: FileList | File[]) => {
        const newFiles: UploadFileDto[] = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (!checkFileSize(file, maxFileSizeMB)) {
                alert(`File ${file.name} size exceeds the limit of ${maxFileSizeMB}MB and will be ignored.`);
                continue;
            }
            newFiles.push(createLocalUploadedFile(file));
        }
        onChange([...uploadedFiles, ...newFiles]);
    };

    const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(e.target.files);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = ''; // Reset input
        }
    };

    // --- Drag & Drop for Upload (Requirement 3) ---
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(Array.from(e.dataTransfer.files));
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };


    // --- Editing (Requirement 2 & 8) ---
    const handleEdit = (fileToEdit: UploadFileDto, index: number) => {
        openModal("otherModal", {
            title: "Edit Image",
            size: "lg",
            content: (
                <CropModal
                    file={fileToEdit}
                    maxFileSizeMB={maxFileSizeMB}
                    onSave={(croppedFile) => {
                        const newFiles = [...uploadedFiles];
                        newFiles[index] = croppedFile;
                        onChange(newFiles);
                        closeModal();
                    }}
                    closeModal={closeModal}
                />
            ),
        });
    };

    const handleRemove = (index: number) => {
        const newFiles = uploadedFiles.filter((_, i) => i !== index);
        onChange(newFiles);
    };

    // --- Reordering (Requirement 4 - Basic implementation) ---
    const handleReorder = (fromIndex: number, toIndex: number) => {
        const result = Array.from(uploadedFiles);
        const [removed] = result.splice(fromIndex, 1);
        result.splice(toIndex, 0, removed);
        onChange(result);
    };

    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    const handleDragStart = (index: number) => {
        dragItem.current = index;
    };

    const handleDragEnter = (index: number) => {
        dragOverItem.current = index;
    };

    const handleSort = () => {
        if (dragItem.current !== null && dragOverItem.current !== null) {
            handleReorder(dragItem.current, dragOverItem.current);
        }
        dragItem.current = null;
        dragOverItem.current = null;
    };

    console.log("value: :", value);

    const renderUploadArea = (
        <div
            className={styles.dropZone}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <p className={styles.title}>Drag 'n' drop images here, or click to select files</p>
            <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={onFileInputChange}
                style={{ display: 'none' }}
            />
        </div>
    );


    return (
        <div className={styles.uploader}>
            {label && <label htmlFor={name}>{label}</label>}

            {renderUploadArea}
            <div className={styles.previewList}>

                {uploadedFiles.map((file: UploadFileDto, index) => (
                    <div
                        // key={file.id}
                        key={`${file.id}-${index}`}
                        className={styles.previewItem}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragEnd={handleSort}
                        onDragOver={(e) => e.preventDefault()}
                    >
                        <img src={file.url} alt={file.name} className={styles.previewImage}/>
                        <div className={styles.actions}>
                            {/*<span>{file.name}</span>*/}
                            <CustomButton onClick={() => handleEdit(file, index)}>
                                <EditIcon width={'24'} height={'24'} />
                            </CustomButton>
                            <CustomButton buttonType={"danger"} onClick={() => handleRemove(index)}>
                                <DeleteIcon width={'24'} height={'24'}/>
                            </CustomButton>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};