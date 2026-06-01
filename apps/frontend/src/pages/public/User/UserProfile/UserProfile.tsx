import styles from "./UserProfile.module.scss";
import {NavLink, Outlet, useParams} from "react-router-dom";
import {useAppParams, useAppSelector} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetUserByIdQuery} from "@frontend/api/API";
import {ContentsIcon, SecurityIcon, ModsIcon, HomeIcon} from "@frontend/components/icons/";
import {Sidebar, Layout} from "src/components/layouts";
import {RowWrapper} from "@frontend/components/wrappers";
import {AvatarCircle, Loader} from "@frontend/components/ui/";
import {ProfilePermissionsProvider} from "@frontend/context";
import {useProfilePermissions} from "@frontend/hooks";


type UserProfileProps = {};

// const linksArray: SidebarItem[] = [
//     {
//         id: "overview",
//         label: "Overview",
//         href: ROUTES.PROFILE.REL_OVERVIEW,
//         icon: <HomeIcon />
//     },
//     {
//         id: "mods_overview",
//         label: "Mods Overview",
//         href: ROUTES.PROFILE.REL_MODS,
//         icon: <ModsIcon />
//     },
//     {
//         id: "plugins_overview",
//         label: "Plugins Overview",
//         href: ROUTES.PROFILE.REL_PLUGINS,
//         icon: <ModsIcon />
//     },
//     {
//         id: "contents_overview",
//         label: "Contents Overview",
//         href: ROUTES.PROFILE.REL_CONTENTS,
//         icon: <ContentsIcon />
//     },
//     {
//         id: "security",
//         label: "Security",
//         href: ROUTES.PROFILE.REL_SECURITY,
//         icon: <SecurityIcon />
//     }
// ]


export const UserProfile = ({}: UserProfileProps) => {
    const {userData} = useAppSelector((state) => state.authReducer);

    const {userId = ""} = useAppParams(ROUTES.PROFILE.ROOT);
    const isMyProfile: boolean = userId === userData?.id;
    const perms = useProfilePermissions(userId);

    // const filtredLinks = linksArray.filter((el) => {
    //     if (isMyProfile) {
    //         return el;
    //     }
    //     return el.id === "overview";
    // })

    const { data: profile, isLoading } = useGetUserByIdQuery({
        id: userId,
        // fields: getFields(FIELDS.authorBase),
    });


    const links = [
        {
            id: "overview",
            label: "Overview",
            href: ROUTES.PROFILE.OVERVIEW.build({userId: userId}),
            icon: <HomeIcon />
        },
        {
            id: "resources",
            label: "Resources",
            icon: <ModsIcon />,
            children: [
                {
                    id: "resources_overview",
                    label: "Overview",
                    href: ROUTES.PROFILE.RESOURCES.OVERVIEW.build({userId: userId}),
                    icon: <ModsIcon />
                },
                {
                    id: "resources_list",
                    label: "Resources List",
                    href: ROUTES.PROFILE.RESOURCES.ROOT.build({userId: userId}),
                    icon: <ContentsIcon />
                }
            ]
        },
        {
            id: "contents",
            label: "Contents",
            icon: <ModsIcon />,
            children: [
                {
                    id: "contents_overview",
                    label: "Overview",
                    href: ROUTES.PROFILE.CONTENTS.OVERVIEW.build({userId: userId}),
                    icon: <ModsIcon />
                },
                {
                    id: "contents_list",
                    label: "Contents List",
                    href: ROUTES.PROFILE.CONTENTS.ROOT.build({userId: userId}),
                    icon: <ContentsIcon />
                },
            ]
        },
        {
            id: "security",
            label: "Security",
            href: ROUTES.PROFILE.SECURITY.build({userId: userId}),
            icon: <SecurityIcon />,
            children: [
                {
                    id: "sessions",
                    label: "Sessions",
                    href: ROUTES.PROFILE.SECURITY.build({userId: userId}),
                    icon: <SecurityIcon />
                },
                {
                    id: "other",
                    label: "Other",
                    href: ROUTES.PROFILE.OTHER.build({userId: userId}),
                    icon: <SecurityIcon />
                }
            ]
        }
    ];

    const filteredLinks = links.filter(link => {
        // return !isMyProfile && link.id !== 'security';
        if (isMyProfile) {
            return link;
        }
        return link.id !== 'security'
    })

    if (isLoading || !profile) return <Loader />;

    return (
        <ProfilePermissionsProvider profileUserId={userId}>
            <Layout>
                <div className={styles.userProfile}>
                    <Sidebar header={
                        <RowWrapper style={{justifySelf: "start", alignSelf: "start"}}>
                            {profile ? (
                                <AvatarCircle avatarSize={"50"} avatar={profile.avatar ?? ""}/>
                            ) : (
                                <Loader/>
                            )}
                            <div>
                                {profile ? (
                                    <p>{profile.username}</p>
                                ) : (
                                    <Loader/>
                                )}

                                {profile ? (
                                    <span>{profile.role}</span>
                                ) : (
                                    <Loader/>
                                )}
                            </div>

                        </RowWrapper>
                    } items={filteredLinks} renderLink={(item, className, classNameForLabel) => {
                        return <NavLink
                            to={item.href ?? ROUTES.NOT_FOUND.path}
                            end
                            className={({isActive}) =>
                                `${className} ${isActive ? styles.activeLink : ""}`
                            }
                        >
                            {item.icon}
                            <span className={classNameForLabel}>{item.label}</span>
                        </NavLink>
                    }}/>
                    <Outlet context={{userId, isMyProfile}}/>
                </div>
            </Layout>
        </ProfilePermissionsProvider>
    );
};