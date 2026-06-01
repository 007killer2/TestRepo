import styles from "./EditModModal.module.scss";
import {FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {useEffect} from "react";
import {toast} from "react-toastify";
import {useGetAllContentsQuery, useGetAllUsersQuery} from "@frontend/api/API";
import {ModalComponent} from "@frontend/components/modals";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {CustomButton, RHFCustomInput} from "@frontend/components/inputs";
import {DependenciesSection, VersionsSelectSection} from "@frontend/components/formSections";
import {AccordionComponent} from "@frontend/components/ui";


type EditModModalProps = {
    mod: any;
    onClose: () => void;
}

export const EditModModal = ({mod, onClose}: EditModModalProps) => {
    // const [updateModFn] = useUpdateModMutation();

    //TODO: Done
    const { data: authorsData } = useGetAllUsersQuery({
        // populated: false,
        // fields: getFields(FIELDS.authorBase)//["username", "role", "id", "avatar"]
    });

    //TODO: Done
    const { data: contentsData } = useGetAllContentsQuery({
        // fields: getFields(FIELDS.contentBase)//['title', 'modId', "id"]
    });

    // useForm инициализируем пустыми значениями — потом будет reset
    const methods = useForm<any>({
        defaultValues: {
            modId: "",
            modName: "",
            dependencies: [],
            // desc: [],
            // authors: [],
            // price: [],
            // versions: [],
            // contents: []
        },
        mode: "all",
        criteriaMode: "all"
    });
    const { control, handleSubmit, reset, formState: {isValid} } = methods;

    useEffect(() => {
        if (mod && authorsData && contentsData) {
            // const values = ModService.buildModFormValues(mod, authorsData, contentsData);
            // methods.reset(values);
            // methods.trigger();
        }
    }, [mod, authorsData, contentsData, reset]);

    const handleEditMod: SubmitHandler<any> = async (data) => {
        try {
            console.log("submit data:", data);
            // const formData = new FormData();

            // const modInfo = ModService.buildDtoForUpdate(mod.id, data);
            // console.log("modInfo: ", modInfo);
            // const result = await updateModFn({modId: mod.id, data: formData}).unwrap();
            //
            // toast.success(result.message, { autoClose: 3000 });
            // onClose();

        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast
                title="Ошибка при редактировании мода"
                message={message}
            />, { autoClose: 3000 });
        }
    };

    // console.log("singleString: ", singleString);


    return (
        <ModalComponent size={"md"} title={"Edit Mod"} onClose={onClose}>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleEditMod)} action="" className={styles.modalForm}>
                    <div className={styles.editModalUserDetails}>
                        <div className={styles.editModalUserDetailsGeneral}>
                            <RHFCustomInput
                                withSpan={true}
                                name={"modId"}
                                control={control}
                                title={"ModId"}
                                rules={{
                                    required: {
                                        value: true,
                                        message: "ModId is required"
                                    }
                                }}
                            />

                            <RHFCustomInput
                                withSpan={true}
                                name={"modName"}
                                control={control}
                                title={"Mod name"}
                                rules={{
                                    required: {
                                        value: true,
                                        message: "Mod name is required"
                                    }
                                }}
                            />
                        </div>



                        {/*<ContentsSelectSection*/}
                        {/*    contents={isContentsSuccess ? contentsData ?? [] : []}*/}
                        {/*    isContentsSuccess={isContentsSuccess}*/}
                        {/*    control={control}*/}
                        {/*/>*/}

                        <VersionsSelectSection control={control} />

                        {/*<AuthorsSelectSection*/}
                        {/*    authors={isAuthorsSuccess ? authorsData ?? [] : []}*/}
                        {/*    isAuthorsSuccess={isAuthorsSuccess}*/}
                        {/*    control={control}*/}
                        {/*/>*/}
                        {/*<AccordionComponent title={"Цены"} speed={2}>*/}
                        {/*    <PriceSection control={control}/>*/}
                        {/*</AccordionComponent>*/}

                        {/*<AccordionComponent title={"Описание"} speed={1}>*/}
                        {/*    <DescSection control={control}/>*/}
                        {/*</AccordionComponent>*/}

                        <AccordionComponent title={"Зависимости"} speed={2}>
                            <DependenciesSection control={control}/>
                        </AccordionComponent>
                    </div>

                    <div className={styles.editModalUserLinks}>

                    </div>

                    <CustomButton disabled={!isValid} title={"Edit mod"} buttonType={"secondary"} type={"submit"}/>
                </form>
            </FormProvider>
            {/*<DevTool control={control}/>*/}
        </ModalComponent>
    );
};