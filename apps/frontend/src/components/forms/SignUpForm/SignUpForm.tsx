import styles from "./SignUpForm.module.scss";
import {FormProvider, type SubmitHandler, useForm} from "react-hook-form";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";
import {zodResolver} from "@hookform/resolvers/zod";
import {SignUpFormValues, SignUpRequestSchema} from "@repo/shared";
import {useGoogleAuthQuery, useLazyGoogleAuthQuery, useRegisterMutation} from "@frontend/api/API";
import {ROUTES} from "@frontend/routes/routes";
import {extractErrorMessage} from "@frontend/utils/utils";
import {isFieldRequired} from "@frontend/utils/zodHelper";
import {CustomErrorToast} from "@frontend/components/notifications";
import {CustomButton, RHFCustomInput} from "@frontend/components/inputs";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";
import {AppleIcon, DiscordIcon, GithubIcon, GoogleIcon, SteamIcon, VKIcon} from "@frontend/components/icons";
type SignUpFormProps = {}

export const SignUpForm = ({}: SignUpFormProps) => {

    const methods = useForm<SignUpFormValues>({
        mode: "onChange",
        defaultValues: {
            username: "",
            password: ""
        },
        resolver: zodResolver(SignUpRequestSchema)
    });

    const { control, handleSubmit, formState: {isValid}} = methods;

    const [registerFn] = useRegisterMutation();
    // const googleAuthFn = useGoogleAuthQuery();
    const [trigger, { data, isLoading }] = useLazyGoogleAuthQuery();
    const navigate = useTypedNavigate();

    const nav = useNavigate();


    const onFormSubmit: SubmitHandler<SignUpFormValues> = async (data) => {
        try {
            console.log("Data: ", data);

            // const dataForSend = UserService.buildSignUpFormData(data);

            const result = await registerFn(data).unwrap();

            toast.success(result.message, {
                autoClose: 3000
            });

            navigate(ROUTES.HOME);
        } catch (error: any) {
            const message = extractErrorMessage(error);
            toast.error(<CustomErrorToast title={"Ошибка регистрации"} message={message} />, {
                autoClose: 3000
            });
            console.error("Ошибка регистрации", error);
        }
    }

    const isRequired = (fieldName: keyof SignUpFormValues) =>
        isFieldRequired(SignUpRequestSchema, fieldName);


    const onInvalid = (errors: any) => {
        console.error("Ошибки валидации:", errors);
    };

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
        <div className={styles.signUpFormContainer}>
            <h2>ADT-Shop</h2>
            <FormProvider {...methods}>
                <form name="sign_up_form" action="" className={styles.signUpForm} onSubmit={handleSubmit(onFormSubmit, onInvalid)}>

                    <RHFCustomInput
                        withSpan={true}
                        title={"Username"}
                        control={control}
                        name={"username"}
                        type={"text"}
                        pos={"start"}
                        id={'sign_up_username'}
                        isRequired={isRequired("username")}
                    />

                    <RHFCustomInput
                        withSpan={true}
                        title={"Email"}
                        control={control}
                        name={"email"}
                        type={"email"}
                        pos={"start"}
                        id={'sign_up_email'}
                        isRequired={isRequired("email")}
                    />

                    <RHFCustomInput
                        withSpan={true}
                        title={"Password"}
                        control={control}
                        name={"password"}
                        type={"password"}
                        pos={"start"}
                        id={'sign_up_password'}
                        isRequired={isRequired("password")}
                    />

                    <RHFCustomInput
                        withSpan={true}
                        title={"Confirm password"}
                        control={control}
                        name={"confirmPassword"}
                        type={"password"}
                        pos={"start"}
                        id={'sign_up_confirm_password'}
                        isRequired={isRequired("confirmPassword")}
                    />

                    <div className={styles.signUpTextBlock}>
                        {/*<p>*/}
                        {/*    People who use our service may have uploaded*/}
                        {/*    your contact information to Instagram.*/}
                        {/*    <Link to={"/signup"}>Learn More</Link>*/}
                        {/*</p>*/}

                        {/*<p>*/}
                        {/*    <span>By signing up, you agree to our </span>*/}
                        {/*    <Link to={"/signup"}>Terms</Link>, <Link to={"/signup"}>Privacy Policy</Link> and <Link*/}
                        {/*    to={"/signup"}>Cookies Policy</Link>.*/}
                        {/*</p>*/}
                    </div>

                    <CustomButton className={styles.signUpBtn} disabled={!isValid} type={"submit"} title={"Sign up"}/>

                    <hr/>

                    <div className={styles.o2authBlock}>
                        <CustomButton onClick={() => handleProvider("github")}  buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <GithubIcon />
                                <span>Github</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("google")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <GoogleIcon />
                                <span>Google</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("discord")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <DiscordIcon />
                                <span>Discord</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("apple")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <AppleIcon />
                                <span>Apple</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("vk")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <VKIcon />
                                <span>VK</span>
                            </div>
                        </CustomButton>

                        <CustomButton onClick={() => handleProvider("steam")} buttonType={'transparent'}>
                            <div className={styles.o2authItemInner}>
                                <SteamIcon width={'40'} height={"40"} />
                                <span>Steam</span>
                            </div>
                        </CustomButton>

                    </div>
                </form>
            </FormProvider>
        </div>
    );
};