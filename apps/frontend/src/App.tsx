import styles from "./app/App.module.css";
import {ToastContainer} from "react-toastify";
import {useEffect} from "react";
import {useTheme} from "@frontend/context";
import {useAppDispatch, useAppSelector} from "@frontend/utils/customHooks";
import {authApi} from "@frontend/api/API";
import {setAuthChecked, setCredentials} from "@frontend/store/authReducer";
import {Loader} from "@frontend/components/ui";
import {MainRouter} from "@frontend/routes/MainRouter";


function App() {
    const {mode} = useTheme();
    const { authChecked } = useAppSelector(state => state.authReducer);
    // const {isLoading} = authApi.useRefreshAccessTokenQuery(undefined, {
    //     skip: authChecked
    // })
    const [refresh, { isLoading }] = authApi.useRefreshAccessTokenMutation();
    const dispatch = useAppDispatch();


    useEffect(() => {
        if (!authChecked) {
            refresh()
                .unwrap()
                .then((data) => {
                    dispatch(setCredentials(data))
                    dispatch(setAuthChecked(true))
                })
                .catch(() => {
                    dispatch(setAuthChecked(true))
                });
        }
    }, [authChecked]);

    if (isLoading || !authChecked) {
        return <div className={styles.appLoading}>
            <Loader/>
        </div>;
    }

    return (
        <div className={styles.app}>
            <ToastContainer theme={mode === "dark" ? "dark" : "light"}/>
            <MainRouter/>
        </div>
    )
}

export default App;
