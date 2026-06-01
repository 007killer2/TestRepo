import styles from "./EditPage.module.scss";
import {useAppParams} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetUserByIdQuery} from "@frontend/api/API";
import {useEffect, useState} from "react";
import {createRemoteUploadedFile} from "@frontend/utils/fileUtils";
import {allowedLinksType} from "@frontend/utils/utils";
import {EditUserForm} from "@frontend/components/forms";

export const EditPage = () => {

    const { userId } = useAppParams(ROUTES.ADMIN.USERS.EDIT);

    const {data: userData} = useGetUserByIdQuery({
        id: userId ?? "",
    });

    const [normalizeUserData, setNormalizeUserData] = useState<any>(null);

    useEffect(() => {
        if (userData) {
            // console.log("userData: ", userData);
            const data = {
                username: userData.username,
                role: userData.role,
                avatar: userData.avatar
                    ? createRemoteUploadedFile(userData.avatar)
                    : null,
                links: allowedLinksType.map(type => {
                    const found = userData.links?.find(l => l.type === type);
                    return { type, url: found?.url || "" };
                })
            }

            setNormalizeUserData(data);
        }
    }, [userData]);

    // useEffect(() => {
    //     if (normalizeUserData) {
    //         console.log("normalizeData updated:", normalizeUserData);
    //     }
    // }, [normalizeUserData]);

    if (!userId || !userData) return null;

    return (
        <main className={styles.adminEditUserPage}>
            {(normalizeUserData && userId) && <EditUserForm user={normalizeUserData} userId={userId ?? ""} isAdmin={true} />}
        </main>
    );
}