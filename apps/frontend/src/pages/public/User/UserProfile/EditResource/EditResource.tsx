import styles from "./EditPage.module.scss";
import {useGetAllUsersQuery, useGetResourceByIdQuery} from "@frontend/api/API";
import {useEffect, useState} from "react";
import {EditResourceForm} from "@frontend/components/forms";
import {useTypedParams} from "@frontend/hooks/useTypedParams";
import {ROUTES} from "@frontend/routes/routes";
import {mapResourceApiToForm} from "@frontend/utils/resourceMapper";

export const EditResource = () => {
    const {resourceId, userId } = useTypedParams(ROUTES.PROFILE.RESOURCES.EDIT)

    const {data: resourceData} = useGetResourceByIdQuery({
        id: resourceId ?? ""
    });

    const {data: usersData} = useGetAllUsersQuery({
        // fields: getFields(FIELDS.authorBase)//['id', 'username', 'avatar', 'role']
    });

    const [normalizeData, setNormalizeData] = useState<any>(null);
    // const [usersData, setUsersData] = useState<any>([]);

    useEffect(() => {
        if (resourceData) {
            const mappedUsers = resourceData.authors.map((el) => {
                return el.user;
            });
            const formData = mapResourceApiToForm(resourceData);

            setNormalizeData(formData);

        }
    }, [resourceData]);


    if (!resourceId || !resourceData) return null;

    return (
        <main className={styles.editPage}>
            {
                (normalizeData && resourceId && usersData) && <EditResourceForm resourceId={resourceId} resource={normalizeData} users={usersData.items} />
            }
        </main>
    );
};