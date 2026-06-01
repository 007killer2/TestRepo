import styles from "./EditResourceForm.module.scss";
import {Link, useLocation, useNavigate} from "react-router-dom";
import React, {useEffect} from "react";
import {Controller, FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import {zodResolver} from "@hookform/resolvers/zod";
import {
    EnumDescriptionType, EnumDevStatus, EnumModLoader, EnumEntityStatus,
    EnumResourceType, EnumServerCore, ImageBlockDto,
    UpdateResourceRequestDto, UpdateResourceRequestSchema, UploadFileDto, SUPPORT_VERSIONS, ContentDto, EnumContentType
} from "@repo/shared";
import {useGetAllContentsQuery, useUpdateResourceMutation} from "@frontend/api/API";
import {mapFormToApi} from "@frontend/utils/resourceMapper";
import {BACKEND_URL} from "@frontend/utils/constants";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ROUTES} from "@frontend/routes/routes";
import {RowWrapper, SectionWrapper} from "@frontend/components/wrappers";
import {CustomButton, DescriptionField, MultipleImageUploader, RHFCustomInput, RHFCustomSelect} from "@frontend/components/inputs";
import {TeamSection, DependenciesSection, PriceSection, VersionsSelectSection} from "@frontend/components/formSections";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {Badge} from "@frontend/components/badges";
import {fmtDate} from "@frontend/utils/timeUtils";
import {ToggleGroup} from "@frontend/components/controls";
import {UniversalList} from "@frontend/components/lists";
import {AvatarCircle} from "@frontend/components/ui";

const FILTERS = ['all', ...Object.values(EnumContentType)];

type EditResourceFormProps = {
    resourceId: string;
    resource: UpdateResourceRequestDto;
    users: any;
}
//
// const prepareDataForForm = (data: FullResourceDto): UpdateResourceRequestDto => {
//     // 1. Создаем базу, которая есть у всех
//     const transformedImages = data.images
//         ? transformBackendUrlsToUploadedFiles(data)
//         : [];
//
//     console.log("data.desc: ", data.desc);
//     const editorFormat = convertDtoToEditorJs(data.desc);
//     console.log("editorFormat: ", editorFormat);
//     const validatedDesc = convertEditorJsToDto(editorFormat);
//     console.log("validatedDesc: ", validatedDesc);
//     const base = {
//         type: data.type,
//         name: data.name,
//         slug: data.slug,
//         price: data.price,
//         relations: data.relations || [],
//         images: data.images || [],
//         desc: validatedDesc || [],
//         authors: data.authors?.map(a => ({
//             user: typeof a.user === 'string' ? a.user : a.user.id,
//             role: a.role
//         })) || [],
//     };
//
//     // 2. Используем type narrowing (сужение типа)
//     if (data.type === EnumResourceType.MOD) {
//         // Здесь TS понимает, что data — это MOD, и разрешает modLoader
//         return {
//             ...base,
//             type: EnumResourceType.MOD,
//             modLoader: data.modLoader || [],
//             mcVersion: data.mcVersion || [],
//             javaVersion: data.javaVersion,
//         } as UpdateResourceRequestDto;
//     } else {
//         // Здесь TS понимает, что data — это PLUGIN
//         return {
//             ...base,
//             type: EnumResourceType.PLUGIN,
//             serverCore: data.serverCore || [],
//             javaVersion: data.javaVersion,
//         } as UpdateResourceRequestDto;
//     }
// };

export const EditResourceForm = ({resourceId, resource, users}: EditResourceFormProps) => {
    const navigate = useTypedNavigate();
    const location = useLocation();
    const from = location.state?.from || "/";
    const [updateModFn] = useUpdateResourceMutation();
    const { data: contentsData } = useGetAllContentsQuery({
        // resourceId: null
    })

    console.log("edit resource: ", resource);
    // const [modContents, setModContents] = useState<string[]>([]);

    const methods = useForm<UpdateResourceRequestDto>({
        mode: "onChange",
        values: {
            authors: resource.authors,
            desc: resource.desc,
            relations: resource.relations,
            devStatus: resource.devStatus,
            resourceStatus: resource.resourceStatus,
            contents: resource.contents,

            slug: resource.slug,
            type: resource.type,
            name: resource.name,
            shortDesc: resource.shortDesc,
            price: resource.price,
            images: resource.images,
            tags: resource.tags,
            modLoader: resource.type === "mod" ? resource.modLoader : [],//resource.modLoa,
            serverCore: resource.type === "plugin" ? resource.serverCore : [],
            existingImages: resource.existingImages,
            javaVersion: resource.javaVersion,
            mcVersion: resource.type === "mod" ? resource.mcVersion : [],
        },
        resolver: zodResolver(UpdateResourceRequestSchema) as any,
    });

    const {control, handleSubmit, formState: {isValid}} = methods;

    const handleSendForm: SubmitHandler<UpdateResourceRequestDto> = async (data) => {
        console.log("Данные ПОСЛЕ валидации Zod:", data);
        try {
            if (!resourceId) return;

            console.log("Data: ", data);

            const dto = mapFormToApi(data);
            console.log("dto:: ", dto);
            const formData = new FormData();

            const {existingImages, images, newImages, desc, ...fields} = dto;
            Object.entries(fields).forEach(([key, val]) => {
                formData.append(key, typeof val === 'object' ? JSON.stringify(val) : String(val));
            });

            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }
            // Добавляем реально НОВЫЕ файлы из загрузчика
            // (Допустим, они хранятся в отдельном стейте или внутри uiImages как File объекты)
            console.log("data.existingImages: ", data.existingImages);
            // const newFiles = (data.existingImages || []).filter(img => img.isNew);
            // newFiles.forEach(file => formData.append('images', file.isNew!));
            console.log("=========================");
            if (data.images && data.images.length > 0) {
                // const newFiles = data.existingImages.filter(img => img.isNew);
                // newFiles.forEach(file => formData.append('images', JSON.stringify(file)));
                const imagesBlock = data.images;

                const existingImageUrls = imagesBlock
                    .filter((img) => !img.isNew)
                    .map((img) => img.url.replace(BACKEND_URL, ""));

                formData.append("existingImages", JSON.stringify(existingImageUrls));

                imagesBlock
                    .filter((img) => img.isNew && img.fileObject instanceof File)
                    .forEach(image => {
                        const file = image.fileObject!;
                        let filename = file.name;

                        if (!/\.[a-zA-Z0-9]+$/.test(filename)) {
                            const ext = file.type.split("/")[1] || "png";
                            filename = `${filename}.${ext}`;
                        }

                        formData.append("images", file, filename);
                    });


            }

            const descFiles: File[] = [];

            console.log("updatedData.desc: ", dto.desc);

            const descForForm = dto.desc?.map((block) => {
                const image = block as ImageBlockDto;
                if (image.type === EnumDescriptionType.IMAGE && image.data?.file) {
                    const fileObj = image.data.file as UploadFileDto;

                    // Если это новый файл
                    if (fileObj.isNew && fileObj.fileObject instanceof File) {
                        descFiles.push(fileObj.fileObject);

                        // Меняем ссылку на "descFiles[index]"
                        return {
                            ...image,
                            data: {
                                ...image.data,
                                file: {
                                    ...fileObj,
                                    url: `descFiles[${descFiles.length - 1}]`,
                                    isNew: false, // уже учли в FormData
                                },
                            },
                        };
                    }

                    // Старое изображение — не трогаем
                    return image;
                }
                return image;
            }) ?? [];
            console.log("descFiles: ", descFiles);
            // Добавляем файлы в FormData
            descFiles.forEach((file) => formData.append("descFiles", file));
            formData.append("desc", JSON.stringify(descForForm));

            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }
            console.log("=========================");
            const result = await updateModFn({id: resourceId, data: formData}).unwrap();
            console.log("result: ", result);

            toast.success(result.message, {
                autoClose: 3000
            });
            navigate(-1);
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast
                title="Ошибка при редактировании мода"
                message={message}
            />, { autoClose: 3000 });
        }
    }

    useEffect(() => {
        if (!resourceId) {
            navigate(ROUTES.ADMIN.MODS.ROOT, { replace: true });
            return;
        }
    }, [resourceId, navigate]);

    const handleFilter = (item: ContentDto, search: string, filter: string) => {
        const matchSearch = !search || item.title.toLowerCase().includes(search);
        const matchFilter = filter === 'all' || item.contentType === filter;
        return matchSearch && matchFilter;
    };

    return (
        <section className={styles.editModForm}>
            <FormProvider {...methods}>
                <div className={styles.header}>
                    <div className={styles.headerTitle}>
                        <Link className={styles.btn} to={from}>← Resources</Link>
                        <h1>Edit Resource</h1>
                    </div>
                    <div className={styles.headerActions}>
                        <CustomButton  className={styles.btn}>Discard</CustomButton>
                        <CustomButton type={'submit'} form={'edit_resource_form'}  buttonType={"primary"} className={styles.btn}>Save Changes</CustomButton>
                    </div>
                </div>
                <form id={"edit_resource_form"} className={styles.editGrid}
                      onSubmit={handleSubmit(handleSendForm, (errors) => console.log("ОШИБКИ ВАЛИДАЦИИ:", errors))}>
                    <div className={styles.leftCol}>
                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Base Info</h2>
                            </div>
                            <div className={styles.sectionBody}>
                                <div className={styles.field}>
                                    <label className={styles.field__label} htmlFor="name">Name</label>
                                    <RHFCustomInput
                                        id={'name'}
                                        name="name"
                                        control={control}
                                        pos={"start"}
                                    />
                                </div>

                                <div className={styles.field}>
                                    <label className={styles.field__label} htmlFor="slug">Slug</label>
                                    <RHFCustomInput
                                        className={styles.field__input}
                                        id={'slug'}
                                        name="slug"
                                        control={control}
                                        pos={"start"}
                                    />
                                </div>
                                <div className={styles.row_2}>
                                    <div className={styles.field}>
                                        <label className={styles.field__label} htmlFor="devStatus">Dev
                                            Status</label>
                                        <RHFCustomSelect name={"devStatus"} control={control}
                                                         options={Object.values(EnumDevStatus).map((devStatus) => {
                                                             return {
                                                                 label: <Badge label={devStatus}
                                                                               variant={devStatus}/>,
                                                                 value: devStatus,
                                                                 displayLabel: devStatus
                                                             }
                                                         })}/>
                                    </div>

                                    <div className={styles.field}>
                                        <label className={styles.field__label} htmlFor="resourceType">Type</label>
                                        <RHFCustomSelect control={control} name={"type"}
                                                         disable={true}
                                                         options={Object.values(EnumResourceType).map((type) => {
                                                             return {
                                                                 value: type,
                                                                 label: type,
                                                                 displayLabel: type
                                                             }
                                                         })}/>
                                    </div>

                                </div>


                                {/*<AuthorsSelectSection control={control} authors={usersData}/>*/}

                            </div>
                        </section>

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Images</h2>
                            </div>
                            <div className={styles.sectionBody}>
                                <Controller
                                    name={"images"}
                                    render={({field}) => {
                                        return <MultipleImageUploader onChange={field.onChange} name={"images"}
                                                                      value={field.value}/>
                                    }}
                                />
                            </div>

                        </section>

                        {/*<section className={styles.sectionCard}>*/}
                        {/*    <div className={styles.sectionHead}>*/}
                        {/*        <h2 className={styles.sectionTitle}>Contents</h2>*/}
                        {/*    </div>*/}
                        {/*    <div className={styles.sectionBody}>*/}
                        {/*        <UniversalList />*/}
                        {/*    </div>*/}

                        {/*</section>*/}

                        <Controller
                            name={'contents'}
                            render={({field}) => {
                                // return <UniversalList
                                //     value={field.value ?? []}
                                //     onChange={field.onChange}
                                // />
                                return (
                                    <UniversalList<ContentDto>
                                        title="Content"
                                        entityName="content"
                                        value={field.value ?? []}
                                        onChange={field.onChange}
                                        availableItems={contentsData?.items ?? []}
                                        filters={FILTERS}
                                        filterFn={handleFilter}

                                        // 3. Выносим структуру карточки для результатов поиска
                                        renderResultItem={(item, onAttach) => (
                                            <li className={styles.resultItem}>
                                                <AvatarCircle avatar={item.images[0]} avatarSize="36" />
                                                <div className={styles.info}>
                                                    <p className={styles.itemName}>{item.title}</p>
                                                </div>
                                                <div className={styles.itemMeta}>
                                                    <Badge label={item.contentType} variant={item.contentType} />
                                                    <CustomButton type="button" onClick={onAttach}>
                                                        Attach
                                                    </CustomButton>
                                                </div>
                                            </li>
                                        )}

                                        // 4. Выносим структуру привязанной карточки
                                        renderAttachedItem={(item, onDetach) => (
                                            <li className={styles.attachedItem}>
                                                <AvatarCircle avatar={item.images[0]} avatarSize="36" />
                                                <div className={styles.info}>
                                                    <p className={styles.itemName}>{item.title}</p>
                                                </div>
                                                <div className={styles.itemMeta}>
                                                    <Badge label={item.contentType} variant={item.contentType} />
                                                    <CustomButton type="button" buttonType="danger" onClick={onDetach}>
                                                        ×
                                                    </CustomButton>
                                                </div>
                                            </li>
                                        )}
                                    />
                                )
                            }}
                        />

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Resource details</h2>
                            </div>
                            <div className={styles.sectionBody}>
                                {resource.type === "mod" && (
                                    <RowWrapper style={{display: "flex", flexWrap: "wrap"}}>
                                        <label htmlFor="">
                                            <span>Mod loaders: </span>
                                            <Controller
                                                name="modLoader"
                                                control={control}
                                                render={({field}) => (
                                                    <ToggleGroup
                                                        options={Object.values(EnumModLoader).map((loader) => {
                                                            return {
                                                                label: loader,
                                                                value: loader
                                                            }
                                                        })}
                                                        value={field.value ?? []}
                                                        onChange={field.onChange}
                                                    />
                                                )}
                                            />
                                        </label>
                                        <RHFCustomInput control={control} name={'javaVersion'} type={"number"}
                                                        title={"Min Java Version"} pos={"start"}/>

                                        {/*<VersionsSelectSection control={control}/>*/}

                                        <label htmlFor="">
                                            <span>Versions</span>
                                            <Controller
                                                name="mcVersion"
                                                control={control}
                                                render={({field}) => (
                                                    <ToggleGroup
                                                        options={SUPPORT_VERSIONS.map((version) => {
                                                            return {
                                                                label: version,
                                                                value: version,
                                                            }
                                                        })}
                                                        value={field.value ?? []}
                                                        onChange={field.onChange}
                                                    />
                                                )}
                                            />
                                        </label>
                                    </RowWrapper>
                                )}

                                {resource.type === "plugin" && (
                                    <div>
                                        <label htmlFor="">
                                            <span>Поддерживаемые ядра</span>
                                            <RHFCustomSelect multiple control={control} name={"serverCore"}
                                                             options={Object.values(EnumServerCore).map((type) => {
                                                                 return {
                                                                     value: type,
                                                                     label: type,
                                                                     displayLabel: type
                                                                 }
                                                             })}/>
                                        </label>

                                        <RHFCustomInput control={control} name={'javaVersion'} type={"number"}
                                                        title={"Min Java Version"} pos={"start"}/>
                                    </div>
                                )}

                            </div>
                        </section>

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Relations</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <DependenciesSection control={control}/>
                            </div>
                        </section>

                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Price</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <PriceSection control={control}/>
                            </div>
                        </section>


                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Description</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <DescriptionField control={control}/>
                            </div>
                        </section>
                    </div>
                    <aside className={styles.rightCol}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Status</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <div className={styles.field}>
                                    <label className={styles.field__label} htmlFor="resourceStatus">Resource
                                        Status</label>
                                    <RHFCustomSelect name={"resourceStatus"} control={control}
                                                     options={Object.values(EnumEntityStatus).map((resourceStatus) => {
                                                         return {
                                                             label: <Badge label={resourceStatus}
                                                                           variant={resourceStatus}/>,
                                                             value: resourceStatus,
                                                             displayLabel: resourceStatus
                                                         }
                                                     })}/>
                                </div>

                                <ul className={styles.metaList}>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>ID: </span>
                                        <span className={styles.metaList__value}>{resourceId} </span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Created: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(resource.createdAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Updated: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(resource.updatedAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}></span>
                                        <span className={styles.metaList__value}></span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Team</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <TeamSection control={control} users={users ?? []}/>
                            </div>
                        </div>
                        <CustomButton type={'submit'} buttonType={"secondary"} className={styles.btn}>Save changes</CustomButton>
                        <CustomButton className={styles.btn}>Discard</CustomButton>

                        <div className={`${styles.sectionCard} ${styles.dangerZone}`}>
                            <div className={`${styles.sectionHead}`}>
                                <h2 className={styles.sectionTitle__danger}>Danger zone</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Archive resource</CustomButton>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Delete resource</CustomButton>
                            </div>
                        </div>
                    </aside>
                </form>

            </FormProvider>
        </section>
    );
};