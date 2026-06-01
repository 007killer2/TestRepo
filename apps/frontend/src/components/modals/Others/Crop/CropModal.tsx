import styles from "./CropModal.module.scss";
import Cropper, {type Area} from "react-easy-crop";
import {useCallback, useState} from "react";
import type {UploadFileDto} from "@repo/shared";
import {ModalContextType} from "@frontend/context/ModalContext/ModalContext";
import {checkFileSize, getExtensionFromMime} from "@frontend/utils/fileUtils";
import {CustomButton, CustomInput, CustomSelect} from "@frontend/components/inputs";

type CropModalProps = {
    // file: FileWithPreview;
    // index: number;
    // onSave: (croppedFile: FileWithPreview, index: number) => void;
    // closeModal: ModalContextType["closeModal"];

    file: UploadFileDto;
    maxFileSizeMB?: number;
    onSave: (croppedFile: UploadFileDto) => void;
    closeModal: ModalContextType["closeModal"];
}

type Aspect = number;

export const CropModal = ({
                              file, maxFileSizeMB, onSave,
                              closeModal

}: CropModalProps) => {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [aspect, setAspect] = useState<Aspect>(1);
    const [circle, setCircle] = useState(false);

    const onCropComplete = useCallback((_croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    }, []);

    const createImage = (url: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
            const image = new Image();
            image.addEventListener('load', () => resolve(image));
            image.addEventListener('error', (error) => reject(error));
            image.setAttribute('crossOrigin', 'anonymous'); // Needed for cross-origin images
            image.src = url;
        });

    const getCroppedImage = async (imageSrc: string, pixelCrop: Area) => {
        const image = await createImage(imageSrc);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) return null;

        canvas.width = pixelCrop.width;
        canvas.height = pixelCrop.height;

        ctx.drawImage(
            image,
            pixelCrop.x,
            pixelCrop.y,
            pixelCrop.width,
            pixelCrop.height,
            0,
            0,
            pixelCrop.width,
            pixelCrop.height
        );


        return new Promise<File | null>((resolve) => {
            canvas.toBlob((blob) => {
                if (!blob) return resolve(null);

                const mimeType = blob.type || file.type || "image/png";
                const ext = getExtensionFromMime(mimeType);

                const baseName = file.name.replace(/\.[^/.]+$/, ""); // убрать старое расширение, если было
                const filename = `${baseName}${ext}`;

                const croppedFile = new File([blob], filename, { type: mimeType });
                resolve(croppedFile);
            }, file.type || "image/png", 0.95);
        });
    };

    const handleSave = async () => {
        if (!croppedAreaPixels) return;

        // Берём File для локальных новых файлов, либо строку URL для уже загруженных
        const fileToCrop: File | string = file.isNew ? (file.url as unknown as File) : file.url;

        const imageUrl = typeof fileToCrop === "string" ? fileToCrop : URL.createObjectURL(fileToCrop);

        const croppedFile = await getCroppedImage(imageUrl, croppedAreaPixels);

        if (croppedFile) {
            if (maxFileSizeMB && !checkFileSize(croppedFile, maxFileSizeMB)) {
                alert(`Cropped file is too large! Max size: ${maxFileSizeMB}MB`);
                return;
            }

            const newUploadedFile: UploadFileDto = {
                ...file,
                url: URL.createObjectURL(croppedFile), // временный blob URL для превью
                fileObject: croppedFile,               // храним реальный File локально
                size: croppedFile.size,
                isNew: true,                            // этот файл ещё не загружен на сервер
            };

            onSave(newUploadedFile);
        }
    };


    return (
        <div className={styles.cropModal}>
            <div className={styles.cropContainer}>

                    <Cropper
                        image={file.url}
                        crop={crop}
                        zoom={zoom}
                        minZoom={1}
                        maxZoom={10}
                        aspect={aspect}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={onCropComplete}
                    />

            </div>
            <div className={styles.cropControls}>
                <div className={styles.controls}>
                    <label>Соотношение:</label>
                    <CustomSelect
                        value={aspect.toString()}
                        onChange={(val) => setAspect(Number(val))}
                        options={[
                            {
                                value: "1",
                                displayLabel: "1:1",
                                label: "1:1"
                            },
                            {
                                value: "1.3333",
                                displayLabel: "4:3",
                                label: "4:3"
                            },
                            {
                                value: "1.7778",
                                displayLabel: "16:9",
                                label: "16:9"
                            }
                        ]
                        }/>

                    <CustomInput
                        name={"Circle"}
                        type={"checkbox"}
                        onChange={(val) => setCircle(Boolean(val))}
                        // defaultValue={circle}
                        checked={circle}
                        // value={circle}
                    />
                </div>

                <div className={styles.buttons}>
                    <CustomButton onClick={handleSave}>Сохранить</CustomButton>
                    <CustomButton onClick={() => closeModal()}>Отмена</CustomButton>
                </div>
            </div>
        </div>
    );
};

// const createImage = (url: string) =>
//     new Promise<HTMLImageElement>((resolve, reject) => {
//         const img = new Image();
//         img.src = url;
//         img.crossOrigin = "anonymous";
//         img.onload = () => resolve(img);
//         img.onerror = (err) => reject(err);
//     });

