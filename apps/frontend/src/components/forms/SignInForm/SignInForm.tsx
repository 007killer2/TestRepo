import styles from "./SignInForm.module.scss";
import {FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {Link, useNavigate} from "react-router-dom";
import {toast} from "react-toastify";
import {SignInFormValues} from "@repo/shared";
import {useLoginMutation} from "@frontend/api/API";
import {UserService} from "@frontend/services/userService";
import {ROUTES} from "@frontend/routes/routes";
import {extractErrorMessage} from "@frontend/utils/utils";
import {CustomButton, RHFCustomInput} from "@frontend/components/inputs";
import {CustomErrorToast} from "@frontend/components/notifications";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {AppleIcon, DiscordIcon, GithubIcon, GoogleIcon, SteamIcon, VKIcon} from "@frontend/components/icons";


type SignInFormProps = {}

export const SignInForm = ({}: SignInFormProps) => {
    // const navigate = useTypedNavigate();
    // const dispatch = useAppDispatch();
    // const {loginError} = useAppSelector(state => state.authReducer);
    // const location: Location<any> = useLocation();
    // const {register, handleSubmit, formState: {errors}} = useForm<SignInFormValues>({
    //     defaultValues: {
    //         usernameOrEmail: "",
    //         password: ""
    //     }
    // });
    //
    // const onFormSubmit = async(data: SignInFormValues): Promise<void> => {
    //     try {
    //         const loginData: ILoginData = {password: ""}
    //         if (data.usernameOrEmail.includes("@")) {
    //             loginData.email = data.usernameOrEmail;
    //         } else {
    //             loginData.username = data.usernameOrEmail;
    //         }
    //         loginData.password = data.password;
    //
    //         const result = await dispatch(loginUser(loginData));
    //         if (loginUser.fulfilled.match(result)) {
    //             navigate("/");
    //             console.log("User logged in successfully", result.payload);
    //         }
    //
    //     } catch (error) {
    //         console.log(error);
    //     }
    // };

    const methods = useForm<SignInFormValues>({
        mode: "onChange",
        defaultValues: {
            usernameOrEmail: "",
            password: "",
            rememberMe: false
        }
    });

    const { control, handleSubmit,  formState: {isValid}} = methods;

    const [loginFn] = useLoginMutation();

    const navigate = useTypedNavigate();

    const onFormSubmit: SubmitHandler<SignInFormValues> = async (data) => {
        try {
            console.log("Data: ", data);

            const dataForSend = UserService.buildSignInFormData(data);

            const result = await loginFn(dataForSend).unwrap();

            toast.success(result.message, {
                autoClose: 3000
            });

            navigate(ROUTES.HOME);
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast title={"Ошибка аутентификации"} message={message}/>, {
                autoClose: 3000
            });
            console.error("Ошибка аутентификации", error);
        }
    }

    const handleGoogle = async() => {
        // trigger();
        // nav('http://localhost:3001/api/users/auth/google');
        //http://localhost:3000/api/auth/oauth/google/callback
        window.location.href = 'http://localhost:3001/api/auth/oauth/google';
    }

    const handleGithub = async() => {
        // trigger();
        // nav('http://localhost:3001/api/users/auth/google');
        window.location.href = 'http://localhost:3001/api/auth/oauth/github';
    }

    const handleDiscord = async() => {
        // trigger();
        // nav('http://localhost:3001/api/users/auth/google');
        window.location.href = 'http://localhost:3001/api/auth/oauth/discord';
    }

    const handleProvider = async (provider: string): Promise<void> => {
        window.location.href = `http://localhost:3001/api/auth/oauth/${provider}`;
    }

    return (
        <div className={styles.signInFormContainer}>
            <h2>ADT-Shop</h2>
            <FormProvider {...methods}>
                <form action="" className={styles.signInForm} onSubmit={handleSubmit(onFormSubmit)}>

                    <RHFCustomInput
                        withSpan={true}
                        title={"Username or Email"}
                        control={control}
                        name={"usernameOrEmail"}
                        type={"text"}
                        pos={"start"}
                        // rules={{
                        //     required: true
                        // }}
                    />

                    <RHFCustomInput
                        withSpan={true}
                        title={"Password"}
                        control={control}
                        name={"password"}
                        type={"password"}
                        pos={"start"}
                        // rules={{
                        //     required: true
                        // }}
                    />

                    <RHFCustomInput name={"rememberMe"} control={control} type={"checkbox"} title={'Remember me'}
                                    withSpan={true}/>

                    <CustomButton disabled={!isValid} className={styles.signInButton} type="submit" title={"Log in"}/>

                    <hr/>

                    <div className={styles.o2authBlock}>
                        <CustomButton onClick={() => handleProvider("github")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <GithubIcon/>
                                <span>Github</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("google")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <GoogleIcon/>
                                <span>Google</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("discord")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <DiscordIcon/>
                                <span>Discord</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("apple")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <AppleIcon/>
                                <span>Apple</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("vk")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <VKIcon/>
                                <span>VK</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("steam")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <SteamIcon width={'40'} height={"40"}/>
                                <span>Steam</span>
                            </div>
                        </CustomButton>

                    </div>

                    <div className={styles.signInFormForgotPassword}>
                        <Link to="/forgot_password">Forgot password?</Link>
                    </div>
                </form>
            </FormProvider>
        </div>
    );
};