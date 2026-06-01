import styles from "./SignUp.module.scss";
import {Link} from "react-router-dom";
import {SignUpForm} from "@frontend/components/forms";

type SignUpProps = {}

export const SignUp = ({}: SignUpProps) => {
    return (
        <main className={styles.signupPage}>
            <section className={styles.signup}>
                <SignUpForm/>

                <div className={styles.have_account_container}>
                    <div className={styles.have_account}>
                        <span>
                            Have an account?
                        </span>
                        <Link to="/signin">Log in</Link>
                    </div>
                </div>
            </section>
        </main>
    );
};