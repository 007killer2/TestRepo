import styles from "./ProfileStats.module.scss";
import {toast} from "react-toastify";
import {Link} from "react-router-dom";
import {FullPrivateUserDto, FullUserDto} from "@repo/shared";
import {useGetAllResourcesQuery, useLogoutMutation, useUnlinkProviderMutation} from "@frontend/api/API";
import {useAppDispatch} from "@frontend/utils/customHooks";
import {KPIItem} from "@frontend/types/types";
import {logout} from "@frontend/store/authReducer";
import {ROUTES} from "@frontend/routes/routes";
import {extractErrorMessage} from "@frontend/utils/utils";
import { ActivityBlock } from "./ActivityBlock";
import { ProfileSocialLinks } from "./ProfileSocialLinks";
import { QuickStatsBlock } from "./QuickStatsBlock";
import { ProfileBlock } from "./ProfileBlock";
import {CustomErrorToast} from "@frontend/components/notifications";
import {CustomButton} from "@frontend/components/inputs";
import {KPIBlock, OAuthConnections} from "@frontend/components/ui";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {ResourceTable} from "@frontend/components/resource";
import React from "react";

type ProfileStatsProps = {
    isMyProfile: boolean;
    userData: FullUserDto | FullPrivateUserDto;
    options?: {
        enableKPIRender?: boolean;
        enableActivityRender?: boolean;
        enableModsRender?: boolean;
    }
}



export const ProfileStats = ({isMyProfile, userData, options}: ProfileStatsProps) => {

    const {data: resourcesData} = useGetAllResourcesQuery({
        limit: 5,
        authorId: userData.id ?? ""
    });

    const [logoutFn] = useLogoutMutation();
    const dispatch = useAppDispatch();

    const navigate = useTypedNavigate();

    const kpiBlocks: KPIItem[] = [
        {label: "Total Resources", value: userData?.modsCount ?? 0, trend: {type: "up", value: "+2 this month"}},
        {label: "Total Contents", value: 0, trend: {type: "up", value: "+5 this month"}},
        {label: "Avg Mod Price", value: 0, trend: {type: "none", value: "Stable"}},
        {label: "Active Sessions", value: 0, trend: {type: "down", value: "-1 today"}}
    ]

    const handleLogout = async() => {
        try {
            const result = await logoutFn().unwrap();

            dispatch(logout());

            navigate(ROUTES.SIGNIN);

            toast.success(result.message, {
                autoClose: 3000
            });
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast title={'Ошибка выхода'} message={message} />, {
                autoClose: 3000
            });
        }
    }

    const handleOpenEditProfile = () => {
        navigate(ROUTES.PROFILE.EDIT, {userId: userData.id});
    }

    return (
        userData && (
            <main className={styles.content}>
                <section className={styles.header}>
                    <div className={styles.headerTitle}>
                        <h1>Account Overview</h1>
                        <p>High-level summary of profile, activity and monetization</p>
                    </div>
                    {isMyProfile && (
                        <div className={styles.headerActions}>
                            <CustomButton onClick={handleOpenEditProfile} className={styles.btn}>Edit Profile</CustomButton>
                            <CustomButton disabled className={styles.btn}>Manage Mods</CustomButton>
                            <CustomButton onClick={handleLogout} buttonType={"danger"} className={`${styles.btn} ${styles.danger}`}>Logout</CustomButton>
                        </div>
                    )}
                </section>

                <section className={styles.profile_summary}>

                    <ProfileBlock isMyProfile={isMyProfile} userData={userData} />

                    <QuickStatsBlock />

                    <ProfileSocialLinks isMyProfile={isMyProfile} links={userData.links} />

                    {isMyProfile && (
                        <OAuthConnections user={userData} />
                    )}
                    {/*<div>*/}
                    {/*    {userData && 'oauth' in userData && (*/}
                    {/*        // userData.oauth.map((el) => {*/}
                    {/*        //     return (*/}
                    {/*        //         <div>*/}
                    {/*        //             <p>{el.provider}</p>*/}
                    {/*        //             <p>{el.providerId}</p>*/}
                    {/*        //         </div>*/}
                    {/*        //     )*/}
                    {/*        // })*/}
                    {/*        <OAuthConnections user={userData} />*/}
                    {/*    )}*/}
                    {/*</div>*/}
                </section>


                {/* KPI */}
                {(options?.enableKPIRender) && (
                    <KPIBlock kpiBlocks={kpiBlocks} />
                )}

                {/* Recent Mods */}
                {(options?.enableActivityRender || options?.enableModsRender) && (
                    <section className={styles.two_col}>
                        {(options?.enableActivityRender) && (
                            <ActivityBlock activityList={[]} title={"Activity"}/>
                        )}


                        {(options?.enableModsRender) && (
                            <ResourceTable
                                resType={'mod'}
                                resources={resourcesData?.items ?? []}
                                headerLink={<Link className={styles.linkSm} to={ROUTES.PROFILE.RESOURCES.OVERVIEW.path}>View all →</Link>}
                            />
                        )}
                    </section>
                )}
            </main>
        )
    );
};