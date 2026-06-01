// import styles from "./MyProfilePanel.module.scss";

import {useEffect} from "react";
import {useOutletContext} from "react-router-dom";
import {useForm} from "react-hook-form";
import {UserProfileOutletContext} from "@frontend/types/types";
import {useGetMeQuery, useGetUserByIdQuery} from "@frontend/api/API";
import {allowedLinksType, getFields} from "@frontend/utils/utils";
import {FIELDS} from "@frontend/utils/constants";
import {createRemoteUploadedFile} from "@frontend/utils/fileUtils";
import {ProfileStats} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats";
import {useProfilePermissions} from "@frontend/context";

type MyProfilePanelProps = {}

interface OverviewFormValues {
    username: string;
    avatar: any;
    links: any[];
}

export const MyProfilePanel = ({}: MyProfilePanelProps) => {
    const {userId} = useOutletContext<UserProfileOutletContext>();
    const perms = useProfilePermissions();

    const {data: fullUserData} = useGetMeQuery({
        id: userId ?? "",
        // fields: getFields(FIELDS.authorFull, ['email'], ['mods']),
        // nestedFields: {
        //     // mods: getFields(FIELDS.modFull),
        //     links: getFields(['url', 'type'])
        // }
    });

    const methods = useForm<OverviewFormValues>({
        mode: "onChange",
        defaultValues: {
            username: "",
            avatar: null,
            links: []
        }
    });


    const { reset} = methods;

    useEffect(() => {
        if (fullUserData) {
            reset({
                username: fullUserData.username,
                avatar: fullUserData.avatar
                    ? createRemoteUploadedFile(fullUserData.avatar)
                    : null,
                links: allowedLinksType.map(type => {
                    const found = fullUserData.links?.find(l => l.type === type);
                    return { type, url: found?.url || "" };
                })
            })

        }
    }, [fullUserData])

    return (
        fullUserData && (
            <ProfileStats isMyProfile={true} userData={fullUserData} options={{enableModsRender: true, enableActivityRender: true, enableKPIRender: true}} />
        )
    );
};