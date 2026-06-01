import styles from "./CreateModModal.module.scss";
import {Controller, FormProvider, useForm} from "react-hook-form";
import {
    DescriptionBlockDto,
    EnumResourceRole,
} from "@repo/shared";
import {useGetAllUsersQuery} from "@frontend/api/API";
import {ModalComponent} from "@frontend/components/modals";
import {CustomButton, MultipleImageUploader, RHFCustomInput} from "@frontend/components/inputs";
import {DependenciesSection, PriceSection, VersionsSelectSection} from "@frontend/components/formSections";
import {AccordionComponent} from "@frontend/components/ui";
import {Editor} from "@frontend/editor/Editor";

type CreateModModalProps = {
    onClose: () => void;
    userInfo?: {
        userId: string;
    }
}



export const CreateModModal = ({onClose, userInfo}: CreateModModalProps) => {
    // const [createModFn] = useCreateModMutation();
    //TODO: Done
    const {data: _authorsData} = useGetAllUsersQuery({
        // populated: false,
        // fields: getFields(FIELDS.authorBase)//["username", "role", "id", "avatar"]
    });

    const methods = useForm<any>({
        defaultValues: {
            modName: "",
            desc: [],
            price: 0,
            dependencies: [],
            authors: userInfo?.userId ? [{userId: userInfo.userId, role: EnumResourceRole.CONTRIBUTOR}] : [],
            versions: [],
            contents: [],
            images: []
        },
        mode: "onChange",
    });

    const { control, handleSubmit, formState: {isValid} } = methods;

    const onSubmit = async (_data: any) => {

        // try {
        //     console.log("Raw form data: ", data);
        //
        //     const formData = new FormData();
        //
        //     // Строковые и массивные поля
        //     formData.append("modName", data.modName);
        //     formData.append("modId", data.modId);
        //     formData.append("versions", JSON.stringify(data.versions));
        //     formData.append("authors", JSON.stringify((data.authors ?? []).filter(user => {
        //         return {
        //             userId: user.userId,
        //             role: user.role
        //         }
        //     })));
        //     formData.append("contents", JSON.stringify(data.contents));
        //     formData.append(
        //         'price',
        //         data.price.toString()
        //     );
        //     formData.append("dependencies", JSON.stringify(data.dependencies));
        //
        //     const descFiles: File[] = [];
        //
        //     const descForForm = (data.desc ?? []).map((block: any) => {
        //         const imageDto = block as ImageBlockDto;
        //         if (imageDto.type === EnumDescriptionType.IMAGE && imageDto.data.file) {
        //             console.log("block: ", imageDto.data.file);
        //
        //             const { url, fileObject, ...dataImage } = imageDto.data.file;
        //             if (fileObject && fileObject instanceof File) {
        //                 const uploadedFile = fileObject;
        //                 console.log("File: ", uploadedFile);
        //                 console.log("url: ", url);
        //                 console.log("dataImage: ", dataImage);
        //                 descFiles.push(uploadedFile);
        //
        //                 return {
        //                     ...imageDto,
        //                     data: {
        //                         ...imageDto.data,
        //                         file: {
        //                             ...dataImage,
        //                             url: `descFiles[${descFiles.length - 1}]`, // 👈 именно здесь ссылка
        //                             isNew: false,
        //                         },
        //                     },
        //                 };
        //             }
        //         }
        //         return block;
        //     });
        //
        //     console.log("descFiles: ", descFiles);
        //
        //     descFiles.forEach(file => {
        //         let filename = file.name;
        //         if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
        //             const ext = file.type.split("/")[1] || "png";
        //             filename = `${filename}.${ext}`;
        //         }
        //         formData.append("descFiles", file, filename);
        //     });
        //
        //     formData.append("desc", JSON.stringify(descForForm));
        //
        //
        //     const images = data.images as UploadFileDto[] | [];
        //
        //     if (images && images.length > 0) {
        //         console.log("images: ", images);
        //         images.forEach((image: UploadFileDto) => {
        //             console.log("Image: ", image);
        //             if (image.isNew && image.fileObject instanceof File) {
        //                 const file = image.fileObject;
        //                 let filename = file.name;
        //
        //                 // если имя без расширения — добавить его из MIME-типа
        //                 if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
        //                     const ext = file.type.split("/")[1] || "png";
        //                     filename = `${filename}.${ext}`;
        //                 }
        //
        //                 formData.append("images", file, filename);
        //             }
        //         })
        //     }
        //
        //     for (const [key, value] of formData.entries()) {
        //         console.log(key, value);
        //     }
        //
        //     const result = await createModFn(formData).unwrap();
        //     toast.success(result.message, {
        //         autoClose: 3000
        //     });
        //     onClose();
        // } catch (error: any) {
        //     const message = extractErrorMessage(error);
        //     toast.error(<CustomErrorToast title={error.status + " " + message} message={error.message} />, {
        //         autoClose: 3000
        //     });
        //     console.log("Error: ", error);
        // }
    };

    return (
       <ModalComponent size={"lg"} onClose={onClose} title={"Create mod"}>
           <FormProvider {...methods}>
               <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>

                   <RHFCustomInput
                       rules={{
                           required: "Modname is required"
                       }}
                       name={"modName"}
                       title={"Mod name"}
                       control={control}/>

                   <RHFCustomInput
                       rules={{
                           required: "Modid is required"
                       }}
                       name={"modId"}
                       title={"Mod id"}
                       control={control}
                   />

                   <Controller
                       name={"images"}
                       render={({field}) => {
                           return <MultipleImageUploader onChange={field.onChange} value={field.value ?? []} name={"images"} />
                       }}
                   />


                   {/*<AuthorsSelectSection authors={authorsData}  control={control} />*/}


                   {/*<AccordionComponent title={"Команда"} speed={2} >*/}
                   {/*    <TeamSection control={control} users={authorsData ?? []}/>*/}
                   {/*</AccordionComponent>*/}

                   <VersionsSelectSection control={control} />

                   <AccordionComponent title={"Цены"} speed={2}>
                       <PriceSection control={control} />
                   </AccordionComponent>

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

                   <AccordionComponent title={"Зависимости"} speed={2} >
                       <DependenciesSection control={control}/>
                   </AccordionComponent>

                   <CustomButton disabled={!isValid} type={"submit"} buttonType="secondary" title={"Create"}/>
               </form>
           </FormProvider>
       </ModalComponent>
    );
};