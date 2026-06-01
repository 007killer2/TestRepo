import styles from './NotFound.module.scss';
import {useNavigate} from "react-router-dom";
import notfoundImg from "@frontend/assets/notfound/notfound_img.png";
import {Layout} from "src/components/layouts";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";

type NotFoundProps = {
    messageObj?: {
        header: string;
        message: string;
        message2: string;
    };
    withoutLayout?: boolean;
}
export const NotFound = ({
                             messageObj = {
                                 header: "Not Found",
                                 message: "Something went wrong",
                                 message2: "Please try again later"
                             },
                             withoutLayout = false,
                         }: NotFoundProps) => {

    const navigate = useTypedNavigate();

    return (
        withoutLayout ? (
            <div className={styles.NotFound}>
                <div>
                    <img className={styles.NotFoundFourImg} src={notfoundImg} alt="notfound_img"/>
                </div>
                <div className={styles.NotFoundInfo}>
                    <h1 className={styles.NotFoundTitle}>{messageObj.header}</h1>
                    <p className={styles.NotFoundDescription}>{messageObj.message}</p>
                    <p className={styles.NotFoundDescription}>{messageObj.message2}</p>
                    <button className={styles.NotFoundBtn} onClick={() => navigate(ROUTES.HOME)}>Go Home</button>
                </div>
            </div>
        ) : (
            <Layout>
                <div className={styles.NotFound}>
                    <div>
                        <img className={styles.NotFoundFourImg} src={notfoundImg} alt="notfound_img"/>
                    </div>
                    <div className={styles.NotFoundInfo}>
                        <h1 className={styles.NotFoundTitle}>{messageObj.header}</h1>
                        <p className={styles.NotFoundDescription}>{messageObj.message}</p>
                        <p className={styles.NotFoundDescription}>{messageObj.message2}</p>
                        <button className={styles.NotFoundBtn} onClick={() => navigate(ROUTES.HOME)}>Go Home</button>
                    </div>
                </div>
            </Layout>
        )
    )
}