import {UploadFileDto} from "@repo/shared";


export type UploadProps = {
    // Common props for both components
    name: string;                     // Form field name
    value: UploadFileDto[] | UploadFileDto | null; // Current value(s)
    onChange: (file: UploadFileDto[] | UploadFileDto | null) => void;
    maxFileSizeMB?: number;           // Max size limit (Requirement 1)
    label?: string;
};



