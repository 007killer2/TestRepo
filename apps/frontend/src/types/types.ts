// resource.form.ts (только фронт)
import {UpdateResourceRequestDto} from "@repo/shared";


export type UserProfileOutletContext  = {
    userId: string;
    isMyProfile: boolean;
};

export type KPIItem = {
    label: string;
    value: any;
    trend: {
        type: "down" | "up" | "none";
        value: any;
    };
}




// UI-состояние одного изображения в галерее
export type ImageFormItem = {
    url: string;
    order: number;
    isNew: boolean;
    isDeleted: boolean;
    fileObject?: File;
};

// Форма расширяет API-схему, заменяя images на UI-версию
// export const UpdateResourceFormSchema = UpdateResourceRequestSchema.omit({
//     // @ts-ignore — discriminatedUnion не поддерживает omit напрямую
// }).and(z.object({
//     uiImages: z.array(ImageFormItemSchema).default([]),
// }));

// Проще — просто тип вручную на основе DTO


export type UpdateResourceFormValues = Omit<UpdateResourceRequestDto, 'existingImages' | 'newImages'> & {
    uiImages: ImageFormItem[];
};