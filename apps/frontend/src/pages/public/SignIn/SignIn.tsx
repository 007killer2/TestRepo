import styles from "./SignIn.module.scss";
import {Link} from "react-router-dom";
import {SignInForm} from "@frontend/components/forms";

type SignInProps = {}

export const SignIn = ({}: SignInProps) => {
    return (
        <main className={styles.signin}>
            <section className={styles.signinFormContainer}>
                <SignInForm/>

                <div className={styles.dontHaveAccountContainer}>
                    <div className={styles.dontHaveAccount}>
                        <span>
                            Don't have an account?
                        </span>
                        <Link to="/signup">Sign up</Link>
                    </div>
                </div>
            </section>
        </main>
    );
};