import styles from "./EditContentForm.module.scss";
import {Controller, FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {useEffect} from "react";
import {toast} from "react-toastify";
import {Link, useLocation} from "react-router-dom";
import {
    EnumContentType,
    EnumDevStatus,
    EnumEntityStatus,
    UpdateContentRequestDto
} from "@repo/shared";
import {useGetAllResourcesQuery, useGetContentByIdQuery, useUpdateContentMutation} from "@frontend/api/API";
import {extractErrorMessage, getFields} from "@frontend/utils/utils";
import {FIELDS} from "@frontend/utils/constants";
import {ContentService} from "@frontend/services/contentService";
import {CustomErrorToast} from "@frontend/components/notifications";
import {ROUTES} from "@frontend/routes/routes";
import {
    CustomButton,
    DescriptionField,
    MultipleImageUploader,
    RHFCustomInput,
    RHFCustomSelect
} from "@frontend/components/inputs";
import {
    DependenciesSection,
    PriceSection
} from "@frontend/components/formSections";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {Badge} from "@frontend/components/badges";
import {fmtDate} from "@frontend/utils/timeUtils";
import {Select} from "@frontend/components/inputs/TestSelector/TestSelector";
import {SortKey, sortOptions} from "@frontend/pages/public/DevPage/DevPage";



type EditContentProps = {
    contentId: string;
    content: UpdateContentRequestDto;
}

export const EditContentForm = ({contentId, content}: EditContentProps) => {
    const navigate = useTypedNavigate();
    const location = useLocation();
    const from = location.state?.from || "/";

    const methods = useForm<UpdateContentRequestDto>({
        mode: "onChange",
        values: {
            title: content.title,
            contentType: content.contentType,
            creatorId: content.creatorId,
            resourceId: content.resourceId,
            desc: content.desc,
            price: content.price,
            images: content.images,
            contentStatus: content.contentStatus,
            devStatus: content.devStatus,
            relations: content.relations
        }
    });

    const {control, handleSubmit, formState: {isValid}, watch} = methods;

    //TODO: Done
    const {data: contentData, isLoading, isError, isSuccess} = useGetContentByIdQuery({
        id: contentId ?? "",
        fields: getFields(FIELDS.contentBase, ['desc', 'price']),//['id', "title", 'contentType', 'modId', 'desc', 'price', 'images'],
        nestedFields: {
            desc: ['type', 'data'],
            price: ['currency', 'amount'],
        }
    });

    //TODO: Done
    const {data: resourcesData} = useGetAllResourcesQuery({});

    const [updateContentFn] = useUpdateContentMutation();

    //
    // useEffect(() => {
    //     if (!contentData || !modsData) return;
    //
    //     const transformedImages = contentData.images
    //         ? transformBackendUrlsToUploadedFiles(contentData.images)
    //         : [];
    //
    //     reset({
    //         title: contentData.title,
    //         contentType: contentData.contentType,
    //         resourceId: contentData.resourceId,
    //         desc: contentData.desc,
    //         price: contentData.price,
    //         images: transformedImages
    //     });
    //     setEditorKey(k => k + 1);
    //
    // }, [contentData, modsData])


    const handleSendForm: SubmitHandler<UpdateContentRequestDto> = async (data) => {
        try {
            if (!contentId) return;

            console.log("Data: ", data);
            const updatedData = ContentService.buildDtoForUpdate(contentId ?? "", data);
            console.log("updatedData: ", updatedData);
            const formData = ContentService.buildContentFormData(updatedData.data);
            console.log("ContentId: ", contentId);
            const result = await updateContentFn({contentId: contentId, data: formData}).unwrap();

            toast.success(result.message, {
                autoClose: 3000
            });

            navigate(-1);
        } catch (error: any) {
            const message = extractErrorMessage(error);

            console.error(error);

            toast.error(<CustomErrorToast
                title="Ошибка при редактировании контента"
                message={message}
            />, {autoClose: 3000});
        }
    }

    useEffect(() => {
        if (!contentId) {
            navigate(ROUTES.ADMIN.CONTENTS.ROOT, {replace: true});
            return;
        }

        if (isError) {
            navigate(ROUTES.ADMIN.CONTENTS.ROOT, {replace: true});
            return;
        }

        // редиректим только если загрузка завершена и данных нет
        if (!isLoading && !contentData) {
            navigate(ROUTES.ADMIN.CONTENTS.ROOT, {replace: true});
        }
    }, [contentId, isError, isLoading, contentData, navigate]);

    return (
        <section className={styles.editModForm}>
            <FormProvider {...methods}>
                <div className={styles.header}>
                    <div className={styles.headerTitle}>
                        <Link className={styles.btn} to={from}>← Contents</Link>
                        <h1>Edit content</h1>
                    </div>
                    <div className={styles.headerActions}>
                        <CustomButton className={styles.btn}>Discard</CustomButton>
                        <CustomButton type={'submit'} form={'edit_content_form'} buttonType={"primary"}
                                      className={styles.btn}>Save Changes</CustomButton>
                    </div>
                </div>
                <form id={"edit_content_form"} className={styles.editGrid}
                      onSubmit={handleSubmit(handleSendForm, (errors) => console.log("ОШИБКИ ВАЛИДАЦИИ:", errors))}>
                    <div className={styles.leftCol}>
                        <section className={styles.sectionCard}>
                            <div className={styles.sectionHead}>
                                <h2 className={styles.sectionTitle}>Base Info</h2>
                            </div>
                            <div className={styles.sectionBody}>

                                <div className={styles.field}>
                                    <label className={styles.field__label} htmlFor="title">Title</label>
                                    <RHFCustomInput
                                        className={styles.field__input}
                                        id={'title'}
                                        name="title"
                                        control={control}
                                        pos={"start"}
                                    />
                                </div>
                                <div className={styles.row_2}>
                                    <div className={styles.field}>
                                        <label className={styles.field__label} htmlFor="devStatus">Dev status</label>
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
                                        <label className={styles.field__label} htmlFor="contentType">Content type</label>
                                        <RHFCustomSelect control={control} name={"contentType"}

                                                         options={Object.values(EnumContentType).map((type) => {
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
                        {/*        <h2 className={styles.sectionTitle}>Content details</h2>*/}
                        {/*    </div>*/}
                        {/*    <div className={styles.sectionBody}>*/}
                        {/*        {resource.type === "mod" && (*/}
                        {/*            <RowWrapper style={{display: "flex", flexWrap: "wrap"}}>*/}
                        {/*                <label htmlFor="">*/}
                        {/*                    <span>Content Type </span>*/}
                        {/*                    <RHFCustomSelect control={control} name={"contentType"}*/}
                        {/*                                     options={Object.values(EnumContentType).map((type) => {*/}
                        {/*                                         return {*/}
                        {/*                                             value: type,*/}
                        {/*                                             label: type,*/}
                        {/*                                             displayLabel: type*/}
                        {/*                                         }*/}
                        {/*                                     })}/>*/}
                        {/*                </label>*/}
                        {/*                <RHFCustomInput control={control} name={'javaVersion'} type={"number"}*/}
                        {/*                                title={"Min Java Version"} pos={"start"}/>*/}

                        {/*                <VersionsSelectSection control={control}/>*/}
                        {/*            </RowWrapper>*/}
                        {/*        )}*/}

                        {/*        {resource.type === "plugin" && (*/}
                        {/*            <div>*/}
                        {/*                <label htmlFor="">*/}
                        {/*                    <span>Поддерживаемые ядра</span>*/}
                        {/*                    <RHFCustomSelect multiple control={control} name={"serverCore"}*/}
                        {/*                                     options={Object.values(EnumServerCore).map((type) => {*/}
                        {/*                                         return {*/}
                        {/*                                             value: type,*/}
                        {/*                                             label: type,*/}
                        {/*                                             displayLabel: type*/}
                        {/*                                         }*/}
                        {/*                                     })}/>*/}
                        {/*                </label>*/}

                        {/*                <RHFCustomInput control={control} name={'javaVersion'} type={"number"}*/}
                        {/*                                title={"Min Java Version"} pos={"start"}/>*/}
                        {/*            </div>*/}
                        {/*        )}*/}

                        {/*    </div>*/}
                        {/*</section>*/}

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
                                    <label className={styles.field__label} htmlFor="contentStatus">Content Status</label>
                                    <RHFCustomSelect name={"contentStatus"} control={control}
                                                     options={Object.values(EnumEntityStatus).map((status) => {
                                                         return {
                                                             label: <Badge label={status}
                                                                           variant={status}/>,
                                                             value: status,
                                                             displayLabel: status
                                                         }
                                                     })}/>
                                </div>

                                <ul className={styles.metaList}>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>ID: </span>
                                        <span className={styles.metaList__value}>{contentId} </span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Created: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(content.createdAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Updated: </span>
                                        <span
                                            className={styles.metaList__value}>{fmtDate(content.updatedAt ?? 'unknown')}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Creator: </span>
                                        <span className={styles.metaList__value}>{content.creatorId}</span>
                                    </li>
                                    <li className={styles.metaList__item}>
                                        <span className={styles.metaList__label}>Resource: </span>
                                        {/*<span className={styles.metaList__value}>{content.resourceId}</span>*/}
                                        <Controller name="resourceId" control={control}
                                                    render={({field}) => (
                                                        <Select value={field.value} onChange={field.onChange}
                                                                         options={resourcesData?.items?.map((el) => {
                                                                             return {
                                                                                 label: el.name,
                                                                                 value: el.id
                                                                             }
                                                                         })}/>
                                                    )}
                                        />
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/*<div className={styles.sectionCard}>*/}
                        {/*    <div className={styles.sectionHead}>*/}
                        {/*        <h2 className={styles.sectionTitle}>Team</h2>*/}
                        {/*    </div>*/}

                        {/*    /!*<div className={styles.sectionBody}>*!/*/}
                        {/*    /!*    <TeamSection control={control} users={users ?? []}/>*!/*/}
                        {/*    /!*</div>*!/*/}
                        {/*</div>*/}
                        <CustomButton type={'submit'} buttonType={"primary"} className={styles.btn}>Save changes</CustomButton>
                        <CustomButton className={styles.btn}>Discard</CustomButton>

                        <div className={`${styles.sectionCard} ${styles.dangerZone}`}>
                            <div className={`${styles.sectionHead}`}>
                                <h2 className={styles.sectionTitle__danger}>Danger zone</h2>
                            </div>

                            <div className={styles.sectionBody}>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Archive
                                    resource</CustomButton>
                                <CustomButton buttonType={'danger'} className={`${styles.btn} ${styles.dangerBtn}`}>Delete
                                    resource</CustomButton>
                            </div>
                        </div>
                    </aside>
                </form>

            </FormProvider>
        </section>
    );
};