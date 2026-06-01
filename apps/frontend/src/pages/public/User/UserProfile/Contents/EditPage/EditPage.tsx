import styles from './EditPage.module.scss';
import {useAppParams} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetContentByIdQuery} from "@frontend/api/API";
import {useEffect, useState} from "react";
import {UpdateContentRequestDto} from "@repo/shared";
import {mapContentApiToForm} from "@frontend/utils/resourceMapper";
import {EditContentForm} from "@frontend/components/forms";
import {Loader} from "@frontend/components/ui";

export const EditPage = () => {
    const {contentId} = useAppParams(ROUTES.ADMIN.CONTENTS.EDIT);

    const {data: contentData} = useGetContentByIdQuery({
        id: contentId ?? ""
    });

    const [normalizeData, setNormalizeData] = useState<UpdateContentRequestDto>();

    useEffect(() => {
        if (contentData) {
            const formData = mapContentApiToForm(contentData);
            console.log("formData: ", formData);
            setNormalizeData(formData);
        }
    }, [contentData]);

    return (
        <main className={styles.editPage}>
            {normalizeData && contentId ? <EditContentForm contentId={contentId} content={normalizeData} /> : <Loader />}
        </main>
    );
};