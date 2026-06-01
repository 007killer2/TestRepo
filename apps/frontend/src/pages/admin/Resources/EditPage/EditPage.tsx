import styles from "./EditPage.module.scss";
import {useAppParams} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetAllUsersQuery, useGetResourceByIdQuery} from "@frontend/api/API";
import {useEffect, useState} from "react";
import {UpdateResourceRequestDto} from "@repo/shared";
import {mapResourceApiToForm} from "@frontend/utils/resourceMapper";
import {EditResourceForm} from "@frontend/components/forms";
import {Loader} from "@frontend/components/ui";


export const EditPage = () => {
    const { resourceId } = useAppParams(ROUTES.ADMIN.RESOURCES.EDIT);
    const {data: resourceData} = useGetResourceByIdQuery({
        id: resourceId ?? '',
    });

    const {data: usersData} = useGetAllUsersQuery({});

    const [normalizeData, setNormalizeData] = useState<UpdateResourceRequestDto>();

    useEffect(() => {
        if (resourceData) {
            const formData = mapResourceApiToForm(resourceData);
            // console.log("formData: ", formData);
            setNormalizeData(formData);
        }
    }, [resourceData]);

    return (
        <main className={styles.editPage}>
            {normalizeData && usersData && resourceId ?
                <EditResourceForm resourceId={resourceId} resource={normalizeData} users={usersData?.items ?? []}/> :
                <Loader/>}
        </main>

    );
}