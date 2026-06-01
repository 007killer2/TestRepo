// import styles from "./EditProfile.module.scss";

import {useOutletContext} from "react-router-dom";
import {useEffect, useState} from "react";
import {UserProfileOutletContext} from "@frontend/types/types";
import {useGetUserByIdQuery} from "@frontend/api/API";
import {createRemoteUploadedFile} from "@frontend/utils/fileUtils";
import {allowedLinksType} from "@frontend/utils/utils";
import {EditUserForm} from "@frontend/components/forms";

type EditProfileProps = {}

export const EditProfile = ({}: EditProfileProps) => {

    const {userId} = useOutletContext<UserProfileOutletContext>();

    const {data: userData} = useGetUserByIdQuery({
        id: userId ?? "",
    });

    const [normalizeUserData, setNormalizeUserData] = useState<any>(null);

    useEffect(() => {
        if (userData) {
            console.log("userData: ", userData);
            const data = {
                username: userData.username,
                role: userData.role,
                // avatar: userData.avatar ? [{
                //     url: `${BACKEND_URL}${userData.avatar}`
                // }] : [],
                avatar: userData.avatar
                    ? createRemoteUploadedFile(userData.avatar)
                    : null,
                // mods: ModService.normalizeMods(userData.mods),
                links: allowedLinksType.map(type => {
                    const found = userData.links?.find(l => l.type === type);
                    return { type, url: found?.url || "" };
                })
            }

            setNormalizeUserData(data);
            console.log("normalizeUserData: ", normalizeUserData);
        }
    }, [userData]);

    if (!userId || !userData) return null;

    return (
        (normalizeUserData && userId) && <EditUserForm userId={userId} user={normalizeUserData} />
    );
};