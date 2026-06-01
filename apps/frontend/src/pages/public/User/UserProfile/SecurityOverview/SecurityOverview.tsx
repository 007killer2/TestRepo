import styles from "./SecurityOverview.module.scss";
import {useNavigate, useOutletContext} from "react-router-dom";
import {useLayoutEffect} from "react";
import {toast} from "react-toastify";
import { SessionsBlock } from "./SessionsBlock";
import {useGetSessionsQuery, useLogoutAllMutation} from "@frontend/api/API";
import {KPIItem, UserProfileOutletContext} from "@frontend/types/types";
import {useAppDispatch} from "@frontend/utils/customHooks";
import {logout} from "@frontend/store/authReducer";
import {ROUTES} from "@frontend/routes/routes";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomErrorToast} from "@frontend/components/notifications";
import {CustomButton} from "@frontend/components/inputs";
import {KPIBlock} from "@frontend/components/ui";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";

type SecurityProps = {}

export const SecurityOverview = ({}: SecurityProps) => {
    const {data: sessions} = useGetSessionsQuery({
        limit: 5
    });
    const { isMyProfile } = useOutletContext<UserProfileOutletContext>();
    const navigate = useTypedNavigate();

    const [logoutAllFn] = useLogoutAllMutation();

    const dispatch = useAppDispatch();


    useLayoutEffect(() => {
        if (!isMyProfile) {
            navigate(-1);
        }
    }, [isMyProfile]);

    const kpiBlocks: KPIItem[] = [
        {label: "Active Sessions", value: 0, trend: {type: "none", value: "Currently active"}},
        {label: "Last Login", value: 0, trend: {type: "none", value: "Most recent activity"}},
        {label: "Unique Devices", value: 0, trend: {type: "none", value: "This month"}},
        {label: "Revoked Sessions", value: 0, trend: {type: "down", value: "SecurityOverview actions"}}
    ]

    const handleLogoutAll = async() => {
        try {
            const result = await logoutAllFn().unwrap();

            console.log("result: ", result.message);

            dispatch(logout());

            navigate(ROUTES.SIGNIN);

            toast.success("Успех", {
                autoClose: 3000
            });
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast title={'Ошибка выхода из сессий'} message={message} />, {
                autoClose: 3000
            });
        }
    }

    return (
        <section id="page-security" className={styles.securitySection}>
            <section className={styles.overview_header}>
                <div className={styles.overview_title}>
                    <h1>Security</h1>
                    <p>Manage active sessions and secure your account</p>
                </div>
                <div className={styles.overview_actions}>
                    <CustomButton disabled className={styles.btn}>Change Password</CustomButton>
                    <CustomButton onClick={handleLogoutAll} className={`${styles.btn} ${styles.danger}`}>Logout All</CustomButton>
                </div>
            </section>

            <KPIBlock kpiBlocks={kpiBlocks}/>

            <SessionsBlock sessions={sessions ?? []} />

        </section>
    );
};