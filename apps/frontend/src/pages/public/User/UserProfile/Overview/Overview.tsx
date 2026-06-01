import styles from "./Overview.module.scss";
import {useOutletContext} from "react-router-dom";
import {UserProfileOutletContext} from "@frontend/types/types";
import { PublicProfilePanel } from "./PublicProfilePanel";
import { MyProfilePanel } from "./MyProfilePanel";


type OverviewProps = {}


export const Overview = ({}: OverviewProps) => {
    // const userData = useAppSelector((state) => state.authReducer.userData);
    // const {userId} = useParams();
    //
    // const isMyProfile = userId === userData?.id;
    // if (!userData) return <Loader />;

    const {isMyProfile} = useOutletContext<UserProfileOutletContext>();



    return (
        <section className={styles.overview}>
            {/*<ProfileHeader/>*/}

            {isMyProfile ? (
                <MyProfilePanel/>
            ) : (
                <PublicProfilePanel/>
            )}
        </section>
    );
};