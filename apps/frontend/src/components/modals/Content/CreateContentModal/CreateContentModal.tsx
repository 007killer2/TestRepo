import styles from "./CreateContentModal.module.scss";
import {Controller, FormProvider, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import type {CreateContentRequestDto, DescriptionBlockDto, ImageBlockDto, UploadFileDto} from "@repo/shared";
import {EnumDescriptionType} from "@repo/shared";
import {useCreateContentMutation, useGetAllResourcesQuery} from "@frontend/api/API";
import {extractErrorMessage} from "@frontend/utils/utils";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, RHFCustomInput} from "@frontend/components/inputs";
import {ContentTypeSelectSection, ModsSelectSection, PriceSection} from "@frontend/components/formSections";
import {MultipleImageUploader} from "@frontend/components/inputs";
import {AccordionComponent} from "@frontend/components/ui";
import {Editor} from "@frontend/editor/Editor/Editor";
import {CustomErrorToast} from "@frontend/components/notifications";

type CreateContentModalProps = {
    onClose: () => void;
    useLocalMods: boolean;
    mods: {
        id: string;
        slug: string;
        name: string;
        images: string[];
    }[]
}

export const CreateContentModal = ({onClose, useLocalMods, mods}: CreateContentModalProps) => {

    const [createContentFn] = useCreateContentMutation();

    //TODO: Done
    // const {data: modsData} = useGetAllResourcesQuery();
    const {data: resourceData} = useGetAllResourcesQuery({
        page: 1,
        limit: 10,
        type: "mod",
        // authorId: userId
        // userId: userId ?? "",
        // fields: getFields(FIELDS.modBase, ['versions', 'price', 'contents', 'updatedAt', 'createdAt'])
    });

    const methods = useForm<CreateContentRequestDto>({
        defaultValues: {
            title: "" ,
            contentType: "item",
            resourceId: "",
            desc: [],
            price: 0,
            images: []
        },
    });

    const { control, handleSubmit, formState: {isValid} } = methods;

    const onSubmit = async (data: CreateContentRequestDto) => {
        try {
            console.log("FormData: ", data);

            const formData = new FormData();

            // Строковые поля
            formData.append('title', data.title);
            formData.append('contentType', data.contentType);
            formData.append('resourceId', data.resourceId);
            // formData.append('creatorId', data.creatorId);

            formData.append(
                'price',
                data.price.toString()
            );

            const descFiles: File[] = [];

            const descForForm = data.desc.map(block => {
                const imageDto = block as ImageBlockDto;
                if (imageDto.type === EnumDescriptionType.IMAGE && imageDto.data.file) {
                    console.log("block: ", imageDto.data.file);

                    const { url, fileObject, ...dataImage } = imageDto.data.file;
                    if (fileObject && fileObject instanceof File) {
                        const uploadedFile = fileObject;
                        console.log("File: ", uploadedFile);
                        console.log("url: ", url);
                        console.log("dataImage: ", dataImage);
                        descFiles.push(uploadedFile);

                        return {
                            ...imageDto,
                            data: {
                                ...imageDto.data,
                                file: {
                                    ...dataImage,
                                    url: `descFiles[${descFiles.length - 1}]`, // 👈 именно здесь ссылка
                                    isNew: false,
                                },
                            },
                        };
                    }
                }
                return block;
            });

            console.log("descFiles: ", descFiles);

            descFiles.forEach(file => {
                let filename = file.name;
                if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
                    const ext = file.type.split("/")[1] || "png";
                    filename = `${filename}.${ext}`;
                }
                formData.append("descFiles", file, filename);
            });

            formData.append("desc", JSON.stringify(descForForm));


            const images = data.images as UploadFileDto[] | [];

            if (images && images.length > 0) {
                console.log("images: ", images);
                images.forEach((image: UploadFileDto) => {
                    console.log("Image: ", image);
                    if (image.isNew && image.fileObject instanceof File) {
                        const file = image.fileObject;
                        let filename = file.name;

                        // если имя без расширения — добавить его из MIME-типа
                        if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
                            const ext = file.type.split("/")[1] || "png";
                            filename = `${filename}.${ext}`;
                        }

                        formData.append("images", file, filename);
                    }
                })
            }

            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }

            const result = await createContentFn(formData).unwrap();

            toast.success(result.message, { autoClose: 3000 });
            onClose();

        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(
                <CustomErrorToast title={'Ошибка создания контента'} message={message} />,
                { autoClose: 3000 }
            );
            console.error("Error: ", error);
        }
    };




    return (
        <ModalComponent size={"lg"} onClose={onClose} title={"Create content"}>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>

                    <RHFCustomInput
                        name={"title"}
                        title={"Content title"}
                        control={control}
                        rules={{
                            required: {
                                value: true,
                                message: "Content title is required"
                            }
                        }}
                    />

                    {/*<CustomInput name={""} title={"Mod id"} control={control}/>*/}

                    <ContentTypeSelectSection control={control} />

                    <Controller
                        name={"images"}
                        render={({field}) => {
                            return <MultipleImageUploader onChange={field.onChange} name={"images"} value={field.value} />
                        }}
                    />

                    <ModsSelectSection
                        mods={useLocalMods ? mods : resourceData?.items}
                    />

                    <PriceSection control={control} />

                    {/*<DescSection control={control} blockId={`create-content`} />*/}
                    <AccordionComponent title={"Описание"} speed={1} >
                        <Controller
                            name="desc"
                            control={control}
                            render={({ field }) => (
                                <Editor
                                    value={field.value ?? []} // DescriptionBlockDto[]
                                    onChange={(data: DescriptionBlockDto[]) => field.onChange(data)}
                                />
                            )}
                        />

                    </AccordionComponent>

                    <CustomButton disabled={!isValid} type={"submit"} buttonType="primary" title={"Create"}/>
                </form>
            </FormProvider>
        </ModalComponent>
    );
};