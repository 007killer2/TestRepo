import styles from "./CreateResourceModal.module.scss";
import {Controller, FormProvider, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import {zodResolver} from "@hookform/resolvers/zod";
import {
    CreateResourceRequestDto,
    CreateResourceRequestSchema, EnumDescriptionType, EnumModLoader, EnumResourceRole,
    EnumResourceType, EnumServerCore, ImageBlockDto, UploadFileDto,
} from "@repo/shared";
import {useCreateResourceMutation, useGetAllUsersQuery} from "@frontend/api/API";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ModalComponent} from "@frontend/components/modals";
import {RowWrapper, SectionWrapper} from "@frontend/components/wrappers";
import {
    CustomButton,
    DescriptionField,
    MultipleImageUploader,
    RHFCustomInput,
    RHFCustomSelect
} from "@frontend/components/inputs";
import {DependenciesSection, PriceSection, TeamSection, VersionsSelectSection} from "@frontend/components/formSections";
import {AccordionComponent} from "@frontend/components/ui";

type CreateResourceModalProps = {
    onClose: () => void;
    userInfo?: {
        userId: string;
    }
}


// const defaultFormValues: CreateResourceFormInput = {
//     authors: authors: userInfo?.userId ? [{userId: userInfo.userId, role: EnumResourceRole.CONTRIBUTOR}] : [],, desc: [], relations: [], slug: "",
//     type: EnumResourceType.MOD,
//     name: "",
//     shortDesc: "",
//     price: 0,
//     images: [],
//     tags: [],
//     modLoader: [],
//     javaVersion: 8,
//     mcVersion: []
// };

export const CreateResourceModal = ({onClose, userInfo}: CreateResourceModalProps) => {
    const [createResourceFn] = useCreateResourceMutation();
    const methods = useForm<CreateResourceRequestDto>({
        mode: "onChange",
        defaultValues: {
            authors: userInfo?.userId ? [{user: userInfo.userId, role: EnumResourceRole.CONTRIBUTOR}] : [],
            desc: [],
            relations: [],
            slug: "",
            type: EnumResourceType.MOD,
            name: "",
            shortDesc: "",
            price: 0,
            images: [],
            tags: [],
            modLoader: [],
            javaVersion: 8,
            mcVersion: []
        } as any,
        shouldUnregister: false,
        resolver: zodResolver(CreateResourceRequestSchema) as any,
    });

    const {data: usersData} = useGetAllUsersQuery({
        // fields: getFields(FIELDS.authorBase, ["modsCount"])//['id', 'username', 'avatar', 'role']
    });

    const {control, watch, handleSubmit} = methods;

    const resourceType = watch("type");


    const onSubmit = async (data: CreateResourceRequestDto) => {
        try {
            console.log("Raw form data: ", data);

            const formData = new FormData();

            // Строковые и массивные поля
            formData.append("name", data.name);
            formData.append("slug", data.slug);
            formData.append("type", data.type);
            if (data.type === "mod") {
                formData.append("javaVersion", data.javaVersion.toString());
                formData.append("mcVersion", JSON.stringify(data.mcVersion));
                formData.append("modLoader", JSON.stringify(data.modLoader))
            }
            if (data.type === "plugin") {
                formData.append("javaVersion", data.javaVersion.toString());
                formData.append("serverCore", JSON.stringify(data.serverCore));
            }
            formData.append("authors", JSON.stringify(data.authors.map(user => {
                return {
                    user: user.user,
                    role: user.role
                }
            })));
            // formData.append("contents", JSON.stringify(data.contents));
            formData.append(
                'price',
                data.price.toString()
            );
            formData.append("relations", JSON.stringify(data.relations));

            const descFiles: File[] = [];

            const descForForm = (data.desc ?? []).map((block: any) => {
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

            const result = await createResourceFn(formData).unwrap();
            console.log("result: ", result);
            toast.success(result.message, {
                autoClose: 3000
            });
            onClose();
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast title={error.status + " " + message} message={error.message} />, {
                autoClose: 3000
            });
            console.log("Error: ", error);
        }
    };

    console.log("resourceType: ", resourceType);
    const onInvalid = (errors: any) => {
        console.error("Ошибки валидации:", errors);
    };

    return (
        <ModalComponent size={"lg"} onClose={onClose} title={"Create resource"}>
            <FormProvider {...methods}>
                <form className={styles.resourceBody} onSubmit={handleSubmit(onSubmit, onInvalid)}>
                    <RowWrapper style={{display: "flex", flexWrap: "wrap"}}>
                        <div>
                            <label>
                                Resource name
                            </label>
                            <RHFCustomInput control={control} name={"name"} placeholder={"My super mod"}/>
                        </div>


                        <div>
                            <label>
                                Resource id
                            </label>
                            <RHFCustomInput control={control} name={"slug"} placeholder={"my_super_mod"}/>

                        </div>
                        <div>
                            <label htmlFor="">
                                Resource type:
                            </label>
                            <RHFCustomSelect control={control} name={"type"}
                                             options={Object.values(EnumResourceType).map((type) => {
                                                 return {
                                                     value: type,
                                                     label: type,
                                                     displayLabel: type
                                                 }
                                             })}/>
                        </div>
                    </RowWrapper>

                    <Controller
                        name={"images"}
                        render={({field}) => {
                            return <MultipleImageUploader onChange={field.onChange} value={field.value ?? []} name={"images"} />
                        }}
                    />

                    {resourceType === EnumResourceType.MOD && (
                        <SectionWrapper title={"Настройки мода"} legendLevel={4}>
                            <RowWrapper style={{display: "flex", flexWrap: "wrap"}}>
                                <label htmlFor="">
                                    <span>Mod loaders: </span>
                                    <RHFCustomSelect multiple control={control} name={"modLoader"}
                                                     options={Object.values(EnumModLoader).map((type) => {
                                                         return {
                                                             value: type,
                                                             label: type,
                                                             displayLabel: type
                                        }
                                    })} />
                                </label>
                                <RHFCustomInput control={control} name={'javaVersion'} type={"number"} title={"Min Java Version"} pos={"start"} />

                                <VersionsSelectSection control={control} />
                            </RowWrapper>
                        </SectionWrapper>
                    )}

                    {resourceType === EnumResourceType.PLUGIN && (
                        <SectionWrapper title={"Настройки плагина"} legendLevel={4}>
                            <label htmlFor="">
                                <span>Поддерживаемые ядра</span>
                                <RHFCustomSelect multiple control={control} name={"serverCore"} options={Object.values(EnumServerCore).map((type) => {
                                    return {
                                        value: type,
                                        label: type,
                                        displayLabel: type
                                    }
                                })} />
                            </label>

                            <RHFCustomInput control={control} name={'javaVersion'} type={"number"} title={"Min Java Version"} pos={"start"} />

                        </SectionWrapper>
                    )}

                    <AccordionComponent title={"Команда"} speed={2} >
                        <TeamSection control={control} users={usersData?.items ?? []}/>
                    </AccordionComponent>


                    <AccordionComponent title={"Цены"} speed={2}>
                        <PriceSection control={control} />
                    </AccordionComponent>

                    <AccordionComponent title={"Описание"} speed={1}>
                        <DescriptionField control={control}/>
                    </AccordionComponent>

                    <AccordionComponent title={"Зависимости"} speed={2}>
                        <DependenciesSection control={control}/>
                    </AccordionComponent>

                    <CustomButton type="submit">Создать</CustomButton>
                </form>
            </FormProvider>
        </ModalComponent>
    );
};