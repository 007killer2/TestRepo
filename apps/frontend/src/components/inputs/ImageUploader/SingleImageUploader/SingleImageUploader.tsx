import styles from "./SingleImageUploader.module.scss";
import React, {useRef} from "react";
import {UploadFileDto} from "@repo/shared";
import {checkFileSize, createLocalUploadedFile} from "@frontend/utils/fileUtils";
import {useModal} from "@frontend/context";
import {CropModal} from "@frontend/components/modals";
import {AvatarCircle} from "@frontend/components/ui";
import {CustomButton, UploadProps} from "@frontend/components/inputs";

type SingleImageUploaderProps = Omit<UploadProps, 'value' | 'onChange'> & {
    value: UploadFileDto | null;
    onChange: (file: UploadFileDto | null) => void;
    isAvatar?: boolean;
};


export const SingleImageUploader: React.FC<SingleImageUploaderProps> = ({name, value, onChange, maxFileSizeMB = 5, label, isAvatar = false}) => {
    const { openModal, closeModal } = useModal();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- Drag & Drop (Requirement 3) ---
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    // --- File Handling (Requirement 1) ---
    const handleFileChange = (file: File) => {
        if (!checkFileSize(file, maxFileSizeMB)) {
            alert(`File size exceeds the limit of ${maxFileSizeMB}MB`);
            return;
        }
        const uploadedFile = createLocalUploadedFile(file);
        onChange(uploadedFile);
    };

    const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFileChange(e.target.files[0]);
        }
        // Reset file input value to allow re-uploading the same file
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    // --- Editing (Requirement 2 & 8) ---
    const handleEdit = (fileToEdit: UploadFileDto) => {
        openModal("otherModal", {
            title: "Edit Image",
            size: "lg",
            content: (
                <CropModal
                    file={fileToEdit}
                    maxFileSizeMB={maxFileSizeMB}
                    onSave={(croppedFile) => {
                        onChange(croppedFile);
                        closeModal();
                    }}
                    closeModal={closeModal}
                />
            ),
        });
    };

    const handleRemove = () => {
        onChange(null);
    };

    //    titles = {
    //                                                                     title: "Перетащите изображения или нажмите для выбора",
    //                                                                     limitTitle: "Макс. размер файла: {size} МБ",
    //                                                                 },
    const renderUploadArea = (
        <div
            className={styles.dropZone}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <p className={styles.title}>Перетащите изображения или нажмите для выбора</p>
            <p className={styles.limit}>Макс. размер файла: {maxFileSizeMB} МБ</p>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={onFileInputChange}
                style={{display: 'none'}}
            />
        </div>
    );


    return (
        <div className={styles.singleUploadContainer}>
            {label && <label htmlFor={name}>{label}</label>}

            {value ? (
                <div className={styles.filePreview}>
                    {isAvatar ? (
                        <AvatarCircle avatar={value.url} avatarSize={"medium"} className={styles.previewImage}/>
                    ) : (
                        <img src={value.url} alt={value.name} className={styles.previewImage}/>
                    )}
                    <div className={styles.fileActions}>
                        {/*<span>{value.name}</span>*/}
                        <CustomButton onClick={() => handleEdit(value)}>Edit</CustomButton>
                        <CustomButton buttonType={"danger"} onClick={handleRemove}>X</CustomButton>
                    </div>
                </div>
            ) : (
                renderUploadArea
            )}
        </div>
    );
};