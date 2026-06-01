import {
    EnumResourceRole,
    EnumUserRole,
    SignInFormValues,
    SignUpFormValues,
    SlimUserDto,
    UpdateUserRequestDto
} from "@repo/shared";

export class UserService {

    static buildSignInFormData = (data: SignInFormValues): SignInFormValues  => {
        // const formData = new FormData();
        //
        // formData.append("usernameOrEmail", data.usernameOrEmail);
        // formData.append("password", data.password);
        // formData.append("rememberMe", String(data.rememberMe));
        return {
            usernameOrEmail: data.usernameOrEmail,
            password: data.password,
            rememberMe: String(data.rememberMe)
        };
    }


    static buildSignUpFormData = (data: SignUpFormValues): any  => {

        const signUpData: any = {confirmPassword: "", email: undefined, password: "", username: ""};
        signUpData.username = data.username;
        signUpData.password = data.password;
        signUpData.confirmPassword = data.confirmPassword;
        if (data.email) {
            signUpData.email = data.email;
        }
        return signUpData;
    }


    // static normalizeAuthors(
    //     authorIds: {userId: string, role: EnumModRole}[] | undefined,
    //     authorsData: UserShortResponseDto[] | undefined,
    //     isSimple: true
    // ): string[];

    // static normalizeAuthors(
    //     authorIds: {userId: string, role: EnumModRole}[] | undefined,
    //     authorsData: UserShortResponseDto[] | undefined,
    //     isSimple?: false
    // ): { id: string; username: string; role: string; avatar: string }[];

    static normalizeAuthors(
        authorIds: {userId: string, role: EnumResourceRole}[] | undefined,
        authorsData: SlimUserDto[] | undefined,
        isSimple: boolean = false
    ) {
        return (authorIds ?? []).map(authorId => {
            const id = typeof authorId === "string" ? authorId : authorId.userId;
            const authorObj = authorsData?.find(a => a.id === id);

            return isSimple ? id : {
                id,
                username: authorObj?.username ?? "Unknown",
                role: authorObj?.role ?? "user",
                avatar: authorObj?.avatar ?? ""
            };
        });
    }


    // static buildUserDto(data: UserFormValues) {
    //     return {
    //         username: data.username
    //
    //     }
    // }

    // static buildUserDtoForCreate (data: CreateUserFormValues): CreateUserDto {
    //     const role = data.role as EnumUserRole;
    //
    //     const dataLinks: IUserLinkDto[] = [];
    //
    //     if (data.links && data.links.length > 0) {
    //         data.links.forEach((el) => {
    //             dataLinks.push(el);
    //         })
    //     }
    //
    //     const createdData: CreateUserDto = {
    //         username: data.username,
    //         role: role ?? "user",
    //         links: dataLinks,
    //         password: "rg4!fgjw6@ffGSJ$5"
    //     }
    //     console.log("createdData: ", createdData);
    //
    //     return createdData;
    // }

    static buildUserDtoForUpdate (data: UpdateUserRequestDto) {
        const role = data.role as EnumUserRole;

        const updatedData: UpdateUserRequestDto = {
            username: data.username,
            // avatar: data.avatar,
            role: role,
            // mods: data.mods,
            links: data.links?.filter((item) => item.url !== ""),
        }

        return updatedData;
    }

}