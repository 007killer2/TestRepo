// import styles from "./PublicProfilePanel.module.scss";
import {useOutletContext} from "react-router-dom";
import {UserProfileOutletContext} from "@frontend/types/types";
import {useGetUserByIdQuery} from "@frontend/api/API";
import {getFields} from "@frontend/utils/utils";
import {FIELDS} from "@frontend/utils/constants";
import {ProfileStats} from "@frontend/pages/public/User/UserProfile/Overview/ProfileStats";

type PublicProfilePanelProps = {}

export const PublicProfilePanel = ({}: PublicProfilePanelProps) => {

    const { userId } = useOutletContext<UserProfileOutletContext>();

    const {data: userData} = useGetUserByIdQuery({
            id: userId ?? "",
            fields: getFields(FIELDS.authorFull),//['id', 'username', 'role', 'avatar', 'mods', 'links', 'createdAt', 'updatedAt'],
            nestedFields: {
                mods: getFields(FIELDS.modBase, ['createdAt', 'updatedAt']),//['id', 'modId', 'modName', 'createdAt', 'updatedAt'],
                links: ['type', 'url']
            }
    });


    return (
        userData && (
            <ProfileStats isMyProfile={false} userData={userData} options={
                {
                    enableModsRender: true,
                    enableActivityRender: false,
                    enableKPIRender: false
                }
            } />
        )
    );
};