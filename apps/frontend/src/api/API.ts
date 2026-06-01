import {
    ContentDto,
    ContentListResponseDto,
    type CreateContentResponseDto,
    CreateResourceResponseDto,
    CreateUserResponseDto,
    CurrencyDto,
    type DeleteContentResponseDto,
    DeleteResourceResponseDto,
    DeleteSessionResponseDto,
    DeleteUserResponseDto,
    EnumContentType,
    EnumModLoader,
    EnumEntityStatus,
    EnumResourceType,
    EnumServerCore,
    EnumUserRole,
    FullContentDto,
    FullResourceDto,
    FullUserDto,
    LogoutAllResponseDto,
    LogoutResponseDto,
    ResourceListResponseDto,
    SessionListResponseDto,
    SessionUi,
    SignInFormValues,
    SignInResponseDto,
    SignUpRequestDto,
    SignUpResponseDto,
    StatsResponseDto,
    StatsUsersResponseDto,
    type UpdateContentResponseDto,
    UpdateResourceResponseDto,
    UpdateUserRequestDto,
    UpdateUserResponseDto,
    UserListResponseDto, FullPrivateUserDto
} from "@repo/shared";
import {BaseQueryFn, createApi, FetchArgs, fetchBaseQuery} from "@reduxjs/toolkit/query/react";
import {FetchBaseQueryError} from "@reduxjs/toolkit/query";
import { Mutex } from 'async-mutex';
import { parseSession } from "src/utils/utils";
import {logout, setAccessToken, setUserData} from "@frontend/store/authReducer";


const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
    baseUrl: "/api",
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as any).authReducer.accessToken;
        if (token) headers.set("Authorization", `Bearer ${token}`);
        return headers;
    },
    credentials: "include",
});

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async(args, api, extraOptions) => {
    await mutex.waitForUnlock();
    
    let result = await baseQuery(args, api, extraOptions);

    
    if (result.error && result.error.status  === 401) {
        
        if (!mutex.isLocked()) {
            const release = await mutex.acquire();
            try {
                console.log('Попытка обновления токена...');
                const refreshResult = await baseQuery({url: '/users/refresh-access-token', method: "POST"}, api, extraOptions);

                if (refreshResult?.data) {


                    const data = refreshResult.data as any; // Типизируйте согласно вашему ответу

                    console.log("userData: ", data.authorizedUser);

                    api.dispatch(setAccessToken(data.accessToken));
                    api.dispatch(setUserData(data.authorizedUser))
                    console.log("Токен успешно обновлен");
                    result = await baseQuery(args, api, extraOptions);
                } else {
                    console.log("Refresh токен невалиден, разлогиниваем...");
                    api.dispatch(logout());
                }
            } finally {
                release();
            }
        } else {
            await mutex.waitForUnlock();
            result = await baseQuery(args, api, extraOptions);
        }
    }
    return result;
}


export const shopApi = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithReauth,//fetchBaseQuery({ baseUrl: BACKEND_URL + "/api" }),
    tagTypes: ["User", "Mod", "Content", "Resource"],
    endpoints: (builder) => ({
        // ---------------- AUTHORS ----------------
        getAllUsers: builder.query<UserListResponseDto, {
            role?: EnumUserRole,
            search?: string,
            orderBy?: string,
            page?: number,
            limit?: number,
        }>({
            query: ({ role, search, orderBy, page, limit}) => {
                const queryParams = new URLSearchParams();
                if (search !== undefined) {
                    queryParams.set("search", String(search));
                }
                if (orderBy !== undefined) {
                    queryParams.set("orderBy", String(orderBy));
                }
                if (page !== undefined) {
                    queryParams.set("page", String(page));
                }
                if (limit !== undefined) {
                    queryParams.set("limit", String(limit));
                }
                if (role !== undefined) {
                    queryParams.set("role", String(role));
                }

                return {
                    url: `/users/`,
                    method: "GET",
                    params: queryParams
                };
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.items.map(({ id }) => ({ type: 'User' as const, id })),
                        { type: 'User', id: 'LIST' },
                    ]
                    : [{ type: 'User', id: 'LIST' }],
        }),
        getUserById: builder.query<FullUserDto, {id: string, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({ id, fields, nestedFields }) => {
                const queryParams: Record<string, string> = {};

                if (fields?.length) {
                    queryParams.fields = fields.join(",");
                }
                if (nestedFields && Object.keys(nestedFields).length > 0) {
                    queryParams.nestedFields = JSON.stringify(nestedFields);
                }
                return {
                    url: `/users/${id}`,
                    method: "GET",
                    params: queryParams
                };
            },
            providesTags: (result, _error, { id }) =>
                result ? [{ type: 'User' as const, id }] : [{ type: 'User' as const, id }],

        }),
        getMe: builder.query<FullPrivateUserDto, {id: string, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({ id, fields, nestedFields }) => {
                const queryParams: Record<string, string> = {};

                if (fields?.length) {
                    queryParams.fields = fields.join(",");
                }
                if (nestedFields && Object.keys(nestedFields).length > 0) {
                    queryParams.nestedFields = JSON.stringify(nestedFields);
                }
                return {
                    url: `/users/me`,
                    method: "GET",
                    params: queryParams
                };
            },
            providesTags: (result, _error, { id }) =>
                result ? [{ type: 'User' as const, id }] : [{ type: 'User' as const, id }],

        }),
        getUsersStats: builder.query<StatsUsersResponseDto, {}>({
            query: () => {
                // const queryParams = new URLSearchParams();
                // if (type !== undefined) {
                //     queryParams.set("type", String(type));
                // }
                return {
                    url: `/users/stats`,
                    method: "GET",
                    // params: queryParams,
                };
            },
        }),
        createAuthor: builder.mutation<CreateUserResponseDto, FormData>({
            query: (body) => ({
                url: "/users",
                method: "POST",
                body
            }),
            invalidatesTags: [{ type: 'User' as const, id: 'LIST' }],
        }),
        updateUser: builder.mutation<UpdateUserResponseDto, { userId: string; data: FormData }>({
            query: ({ userId, data }) => ({
                url: `/users/${userId}`,
                method: "PATCH",
                body: data
            }),
            invalidatesTags: (_result, _error, { userId, data }) => {
                const tags: { type: "User" | "Mod" | "Content"; id: string | "LIST" }[] = [
                    { type: "User", id: userId },
                    { type: "User", id: "LIST" }
                ];

                const modsRaw = data.get("mods");
                let mods: string[] = [];

                if (modsRaw) {
                    try {
                        mods = JSON.parse(modsRaw.toString());
                    } catch {
                        mods = [modsRaw.toString()];
                    }
                }

                if (mods.length) {
                    mods.forEach((modId) => tags.push({ type: "Mod", id: modId }));
                    tags.push({ type: "Mod", id: "LIST" });
                }

                return tags;
            },
        }),
        // changeAuthorRole: builder.mutation<ChangeUserRoleResponse, { authorId: string; dto: UpdateUserRoleDto }>({
        //     query: ({ authorId, dto }) => ({
        //         url: `/users/${authorId}/role`,
        //         method: "PATCH",
        //         body: dto
        //     }),
        //     invalidatesTags: (_result, _error, { authorId }) => [{ type: "User" as const, id: authorId }],
        // }),


        //ChangeUserLinksResponse
        updateUserLinks: builder.mutation<UpdateUserResponseDto, { id: string; dto: UpdateUserRequestDto['links'] }>({
            query({id, dto}) {
                return {
                    url: `/users/${id}/links`,
                    method: "PATCH",
                    body: dto
                }
            },
            invalidatesTags: (_result, _error, { id }) => [{ type: "User" as const, id: id }],
        }),
        deleteAuthor: builder.mutation<DeleteUserResponseDto, { id: string; forceDelete?: boolean }>({
            query: ({ id, forceDelete }) => {
                const queryParams = new URLSearchParams();
                if (forceDelete !== undefined) {
                    queryParams.set("forceDelete", String(forceDelete));
                }
                return {
                    url: `/users/${id}`,
                    method: "DELETE",
                    params: queryParams
                }
            },
            invalidatesTags: [
                { type: 'User' as const, id: 'LIST' },
                { type: 'Mod' as const, id: 'LIST' }
            ],

        }),

        // ---------------- RESOURCES ----------------
        getResourceById: builder.query<FullResourceDto, {id: string, populated?: boolean, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({ id, populated, fields, nestedFields }) => {
                const queryParams = new URLSearchParams();
                if (populated !== undefined) {
                    queryParams.set("populated", String(populated));
                }
                if (fields?.length) {
                    queryParams.set("fields", fields.join(","));
                }
                if (nestedFields !== undefined && Object.keys(nestedFields).length > 0) {
                    queryParams.set("nestedFields", JSON.stringify(nestedFields));
                }
                return {
                    url:  `/resources/${id}`,
                    method: "GET",
                    params: queryParams,
                };
            },
            providesTags: (result, _error, { id }) => {
                if (!result) return [{ type: 'Resource' as const, id }];

                const tags: any[] = [
                    { type: 'Resource' as const, id },
                    { type: 'Resource' as const, id: 'LIST' },
                ];

                // Обработка авторов (IModAuthor<string | UserResponseDto>)
                // result.authors?.forEach((author) => {
                //     // Вытаскиваем ID в зависимости от того, пришла строка или объект
                //     console.log("author: ", author);
                //     const userId = author.userId
                //
                //     tags.push({ type: 'User' as const, id: userId });
                // });
                //
                // // Обработка контента (string | ContentResponseDto)
                // result.contents?.forEach((content) => {
                //     console.log("content: ", content);
                //     const contentId = typeof content === 'string'
                //         ? content
                //         : content.id;
                //
                //     tags.push({ type: 'Content' as const, id: contentId });
                // });

                return tags;
            },

        }),


        ///////
        getResourcesStats: builder.query<StatsResponseDto, {userId?: string, type: string}>({
            query: ({ userId, type }) => {
                const queryParams = new URLSearchParams();
                if (type !== undefined) {
                    queryParams.set("type", String(type));
                }
                if (userId !== undefined) {
                    queryParams.set("userId", String(userId));
                }
                return {
                    url: `/resources/stats/${userId}/${type}`,
                    method: "GET",
                    params: queryParams,
                };
            },
        }),

        getAllResources: builder.query<ResourceListResponseDto, {
            resourceStatus?: EnumEntityStatus,
            modLoader?: EnumModLoader,
            type?: EnumResourceType,
            serverCore?: EnumServerCore,
            javaVersion?: number,
            authorId?: string
            search?: string,
            orderBy?: string,
            page?: number,
            limit?: number,
        }>({
            query: ({resourceStatus, modLoader, serverCore, javaVersion, search, orderBy, page, limit, type, authorId }) => {
                const queryParams = new URLSearchParams();
                if (resourceStatus !== undefined) {
                    queryParams.set("resourceStatus", String(resourceStatus));
                }
                if (modLoader !== undefined) {
                    queryParams.set("modLoader", String(modLoader));
                }
                if (serverCore !== undefined) {
                    queryParams.set("serverCore", String(serverCore));
                }
                if (search !== undefined) {
                    queryParams.set("search", String(search));
                }
                if (orderBy !== undefined) {
                    queryParams.set("orderBy", String(orderBy));
                }
                if (javaVersion !== undefined) {
                    queryParams.set("javaVersion", String(javaVersion));
                }
                if (page !== undefined) {
                    queryParams.set("page", String(page));
                }
                if (limit !== undefined) {
                    queryParams.set("limit", String(limit));
                }
                if (type !== undefined) {
                    queryParams.set("type", String(type));
                }
                if (authorId !== undefined) {
                    queryParams.set("authorId", String(authorId));
                }
                // if (pages?.length) {
                //     queryParams.set("fields", fields.join(","));
                // }
                // if (nestedFields !== undefined && Object.keys(nestedFields).length > 0) {
                //     queryParams.set("nestedFields", JSON.stringify(nestedFields));
                // }
                return {
                    url: `/resources/`,
                    method: "GET",
                    params: queryParams,
                };
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.items.map(({ id }) => ({ type: 'Resource' as const, id })),
                        { type: 'Resource', id: 'LIST' },
                    ]
                    : [{ type: 'Resource', id: 'LIST' }],
        }),
        createResource: builder.mutation<CreateResourceResponseDto, FormData>({
            query: (body) => ({
                url: "/resources",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: 'Resource' as const, id: 'LIST' }],
        }),
        updateResource: builder.mutation<UpdateResourceResponseDto, { id: string; data: FormData }>({
            query: ({ id, data }) => ({
                url: `/resources/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { id }) => {
                const tags: { type: "User" | "Resource" | "Content"; id: string | "LIST" }[] = [
                    // { type: "User", id: userId },
                    // { type: "User", id: "LIST" },
                    { type: 'Resource', id: id },
                    { type: 'Resource', id: 'LIST' }
                ];
                // const authorsRaw = data.get("authors");
                // let authors: string[] = [];
                //
                // if (authorsRaw) {
                //     try {
                //         authors = JSON.parse(authorsRaw.toString());
                //     } catch {
                //         authors = [authorsRaw.toString()];
                //     }
                // }

                // if (authors.length) {
                //     authors.forEach((authorId) => tags.push({ type: "User", id: authorId }));
                //     tags.push({ type: "User", id: "LIST" });
                // }

                // const contentsRaw = data.get("contents");
                // let contents: string[] = [];
                //
                // if (contentsRaw) {
                //     try {
                //         contents = JSON.parse(contentsRaw.toString());
                //     } catch {
                //         contents = [contentsRaw.toString()];
                //     }
                // }
                //
                // if (contents.length) {
                //     contents.forEach((contentId) => tags.push({ type: "Content", id: contentId }));
                //     tags.push({ type: "Content", id: "LIST" });
                // }
                return tags;
            }
        }),
        deleteResource: builder.mutation<DeleteResourceResponseDto, { id: string, forceDelete?: boolean }>({
            query: ({ id, forceDelete }) => {
                const queryParams = new URLSearchParams();
                if (forceDelete !== undefined) {
                    queryParams.set("forceDelete", String(forceDelete));
                }

                return {
                    url: `/resources/${id}`,
                    method: "DELETE",
                    params: queryParams
                }
            },
            invalidatesTags: [{ type: 'Resource' as const, id: 'LIST' }],

        }),
        //////
        updateMod: builder.mutation<UpdateResourceResponseDto, { modId: string; data: FormData }>({
            query: ({ modId, data }) => ({
                url: `/resources/${modId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { modId, data }) => {
                const tags: { type: "User" | "Mod" | "Content"; id: string | "LIST" }[] = [
                    // { type: "User", id: userId },
                    // { type: "User", id: "LIST" },
                    { type: 'Mod', id: modId },
                    { type: 'Mod', id: 'LIST' }
                ];
                const authorsRaw = data.get("authors");
                let authors: string[] = [];

                if (authorsRaw) {
                    try {
                        authors = JSON.parse(authorsRaw.toString());
                    } catch {
                        authors = [authorsRaw.toString()];
                    }
                }

                if (authors.length) {
                    authors.forEach((authorId) => tags.push({ type: "User", id: authorId }));
                    tags.push({ type: "User", id: "LIST" });
                }

                const contentsRaw = data.get("contents");
                let contents: string[] = [];

                if (contentsRaw) {
                    try {
                        contents = JSON.parse(contentsRaw.toString());
                    } catch {
                        contents = [contentsRaw.toString()];
                    }
                }

                if (contents.length) {
                    contents.forEach((contentId) => tags.push({ type: "Content", id: contentId }));
                    tags.push({ type: "Content", id: "LIST" });
                }
                return tags;
            }
        }),
        deleteMod: builder.mutation<DeleteResourceResponseDto, { id: string, forceDelete?: boolean }>({
            query: ({ id, forceDelete }) => {
                const queryParams = new URLSearchParams();
                if (forceDelete !== undefined) {
                    queryParams.set("forceDelete", String(forceDelete));
                }

                return {
                    url: `/resources/${id}`,
                    method: "DELETE",
                    params: queryParams
                }
            },
            invalidatesTags: [{ type: 'Mod' as const, id: 'LIST' }],

        }),

        // ---------------- CONTENTS ----------------
        getAllContents: builder.query<ContentListResponseDto, {
            contentStatus?: EnumEntityStatus,
            page?: number,
            limit?: number,
            resourceId?: string | null,
            creatorId?: string  | null,
            type?: EnumContentType,
            authorId?: string
            search?: string,
            orderBy?: string
        }>({
            query: ({contentStatus, page, limit, resourceId, creatorId, type, search, orderBy}) => {
                const queryParams = new URLSearchParams();
                if (contentStatus !== undefined) {
                    queryParams.set("contentStatus", String(contentStatus));
                }
                if (search !== undefined) {
                    queryParams.set("search", String(search));
                }
                if (orderBy !== undefined) {
                    queryParams.set("orderBy", String(orderBy));
                }
                if (type !== undefined) {
                    queryParams.set("type", String(type));
                }
                if (page !== undefined) {
                    queryParams.set("page", String(page));
                }
                if (limit !== undefined) {
                    queryParams.set("limit", String(limit));
                }
                if (resourceId !== undefined && resourceId === null) {
                    queryParams.set("resourceId", String(resourceId));
                }
                if (creatorId !== undefined) {
                    queryParams.set("creatorId", String(creatorId));
                }
                return {
                    url:  "/contents/",
                    method: "GET",
                    params: queryParams
                }
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.items.map(({ id }) => ({ type: 'Content' as const, id })),
                        { type: 'Content', id: 'LIST' },
                    ]
                    : [{ type: 'Content', id: 'LIST' }],
        }),
        getContentsStats: builder.query<StatsResponseDto, {userId?: string}>({
            query: ({ userId }) => {
                const queryParams = new URLSearchParams();
                if (userId !== undefined) {
                    queryParams.set("userId", String(userId));
                }
                return {
                    url: `/contents/stats`,
                    method: "GET",
                    params: queryParams,
                };
            },
        }),

        getAllContentsByUser: builder.query<ContentDto[], {userId?: string, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({userId, fields, nestedFields}) => {
                const queryParams = new URLSearchParams();
                if (fields?.length) {
                    queryParams.set("fields", fields.join(","));
                }
                if (nestedFields !== undefined && Object.keys(nestedFields).length > 0) {
                    queryParams.set("nestedFields", JSON.stringify(nestedFields));
                }
                return {
                    url:  `/contents/by-user/${userId}`,
                    method: "GET",
                    params: queryParams
                }
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ id }) => ({ type: 'Content' as const, id })),
                        { type: 'Content' as const, id: 'LIST' },
                    ]
                    : [{ type: 'Content' as const, id: 'LIST' }],
        }),

        getAllByUserWithModName: builder.query<ContentDto[], {userId?: string, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({userId, fields, nestedFields}) => {
                const queryParams = new URLSearchParams();
                if (fields?.length) {
                    queryParams.set("fields", fields.join(","));
                }
                if (nestedFields !== undefined && Object.keys(nestedFields).length > 0) {
                    queryParams.set("nestedFields", JSON.stringify(nestedFields));
                }
                return {
                    url:  `/contents/by-user/all-contents/${userId}`,
                    method: "GET",
                    params: queryParams
                }
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ id }) => ({ type: 'Content' as const, id })),
                        { type: 'Content' as const, id: 'LIST' },
                    ]
                    : [{ type: 'Content' as const, id: 'LIST' }],
        }),
        getContentById: builder.query<FullContentDto, {id: string, populated?: boolean, fields?: string[], nestedFields?: Record<string, string[]>}>({
            query: ({ id, populated, fields, nestedFields }) => {
                const queryParams = new URLSearchParams();
                if (populated !== undefined) {
                    queryParams.set("populated", String(populated));
                }
                if (fields?.length) {
                    queryParams.set("fields", fields.join(","));
                }
                if (nestedFields !== undefined && Object.keys(nestedFields).length > 0) {
                    queryParams.set("nestedFields", JSON.stringify(nestedFields));
                }

                return {
                    url:  `/contents/${id}`,
                    method: "GET",
                    params: queryParams,
                };
            },
            providesTags: (result, _error, { id }) =>
                result ? [{ type: 'Content' as const, id }] : [{ type: 'Content' as const, id }],

        }),
        createContent: builder.mutation<CreateContentResponseDto, FormData>({
            query: (body) => ({
                url: "/contents",
                method: "POST",
                body,
            }),
            invalidatesTags: [{ type: 'Content' as const, id: 'LIST' }],
        }),
        updateContent: builder.mutation<UpdateContentResponseDto, { contentId: string; data: FormData }>({
            query: ({ contentId, data }) => ({
                url: `/contents/${contentId}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (_result, _error, { contentId, data }) =>
            {
                const tags: { type: "User" | "Resource" | "Content"; id: string | "LIST" }[] = [
                    { type: 'Content', id: contentId },
                    { type: 'Content', id: 'LIST' }
                ];

                const slugRaw = data.get("slug");
                let slug: string = "";

                if (slugRaw) {
                    try {
                        slug = JSON.parse(slugRaw.toString());
                    } catch {
                        slug = "";
                    }
                }
                if (slug) {
                    tags.push({type: "User", id: slug});
                    tags.push({ type: "User", id: "LIST" });
                }
                return tags;
            }
        }),
        deleteContent: builder.mutation<DeleteContentResponseDto, { contentId: string }>({
            query: ({ contentId }) => ({
                url: `/contents/${contentId}`,
                method: "DELETE"
            }),
            invalidatesTags: [{ type: 'Content' as const, id: 'LIST' }],
        }),
        getActualCurrency: builder.query<CurrencyDto, {base?: string, rates?: string[], userBase?: string}>({
            query: ({ base, rates, userBase }) => {
                const params = new URLSearchParams();
                if (base) params.append("base", base);
                if (rates?.length) params.append("rates", rates.join(","));
                if (userBase) params.append("userBase", userBase);
                return {
                    url: "/currency",
                    method: "GET",
                    params
                };
            },
        }),
    }),
});

export const sessionsApi = createApi({
    reducerPath: "sessionsApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ['Sessions'],
    endpoints: (builder) => ({
        getSessions: builder.query<SessionUi[], {page?: number, limit?: number, revoke?: string}>({
            query: ({page, limit, revoke}) => {
                // providesTags: ["Sessions"],
                const queryParams = new URLSearchParams();
                if (page !== undefined) {
                    queryParams.set("page", String(page));
                }
                if (limit !== undefined) {
                    queryParams.set("limit", String(limit));
                }
                if (revoke !== undefined) {
                    queryParams.set("revoke", String(revoke));
                }
                return {
                    url: "/users/sessions",
                    method: "GET",
                    params: queryParams
                };
            },
            transformResponse: (response: SessionListResponseDto) => {
                console.log("sessions: ", response.items);
                return  response.items.map(parseSession)
            },
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ sessionId }) => ({ type: 'Sessions' as const, id: sessionId })),
                        { type: 'Sessions', id: 'LIST' },
                    ]
                    : [{ type: 'Sessions', id: 'LIST' }],
            // providesTags: ['Sessions']
        }),
        //DeleteSessionResponse
        deleteUserSession: builder.mutation<DeleteSessionResponseDto, {sessionId: string}>({
            query: ({sessionId}) => {
                // const queryParams = new URLSearchParams();
                // if (sessionId !== undefined) {
                //     queryParams.set("sessionId", sessionId);
                // }
                return {
                    url: `/users/sessions/${sessionId}`,
                    method: "DELETE",
                    // params: queryParams
                }
            },
            invalidatesTags: [{ type: 'Sessions' as const, id: 'LIST' }],
        })
    })
})

export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["User"],
    endpoints: (builder) => ({
        register: builder.mutation<SignUpResponseDto, SignUpRequestDto>({
            query: (dto) => {
                const formData = new FormData();
                formData.append('username', dto.username);
                if (dto.email) formData.append('email', dto.email);
                formData.append('password', dto.password);

                // for (const [key, value] of data.entries()) {
                //     console.log(key, value);
                // }
                return {
                    url: "/users/register",
                    method: "POST",
                    body: formData
                }
            },
            invalidatesTags: [{ type: 'User' as const, id: 'LIST' }],
        }),
        googleAuth: builder.query<any, void>({
            query: () => ({
                url: "/users/google/auth",
                method: "GET",
            }),
        }),
        // unlinkProvider: builder.mutation<void, string>({
        //     mutation: (provider: string) => ({
        //         url: `/${provider}`,
        //         method: 'DELETE',
        //     }),
        //     // инвалидируем кэш профиля, чтобы список провайдеров обновился
        //     // invalidatesTags: ['Profile'],
        // }),
        unlinkProvider: builder.mutation<void, string>({
            query: (provider: string) => ({
                url: `/auth/oauth/${provider}`,
                method: "DELETE",
            }),
        }),
        login: builder.mutation<SignInResponseDto, SignInFormValues>({
            query: (body) => ({
                url: "/users/login",
                method: "POST",
                body
            }),
            invalidatesTags: [
                { type: 'User', id: 'LIST' },

            ],
            onQueryStarted: async (_, { dispatch, queryFulfilled }) => {
                try {
                    await queryFulfilled;
                    dispatch(sessionsApi.util.invalidateTags([{ type: 'Sessions', id: 'LIST' }]));
                } catch {}
            }
        }),
        refreshAccessToken: builder.mutation<{accessToken: string, authorizedUser: SignInResponseDto['authorizedUser'], sessionId: string}, void>({
            query: () => ({
                url: "/users/refresh-access-token",
                method: "POST",
            }),
        }),
        //LogoutResponseDto
        logout: builder.mutation<LogoutResponseDto, void>({
            query: () => ({
                url: "/users/logout",
                method: "POST",
            }),
        }),

        //LogoutAllResponseDto
        logoutAll: builder.mutation<LogoutAllResponseDto, void>({
            query: () => ({
                url: "/users/logout-all",
                method: "POST",
            }),
        }),
        // logoutAll: builder.mutation(...),
    }),
});
// ---------------- EXPORT HOOKS ----------------
export const {
    useGetAllUsersQuery,
    useGetUserByIdQuery,
    useGetMeQuery,
    useGetUsersStatsQuery,
    useCreateAuthorMutation,
    useUpdateUserMutation,
    // useChangeAuthorRoleMutation,
    useUpdateUserLinksMutation,
    useDeleteAuthorMutation,


    useGetResourceByIdQuery,
    useGetAllResourcesQuery,
    useGetResourcesStatsQuery,
    /////
    useCreateResourceMutation,
    useUpdateResourceMutation,
    useDeleteResourceMutation,
    useDeleteModMutation,

    useGetAllContentsQuery,
    useGetContentsStatsQuery,
    useGetContentByIdQuery,
    useCreateContentMutation,
    useUpdateContentMutation,
    useDeleteContentMutation,
    useGetActualCurrencyQuery
} = shopApi;

export const {
    useRegisterMutation,
    useLoginMutation,
    useLogoutMutation,
    useGoogleAuthQuery,
    useUnlinkProviderMutation,
    useLazyGoogleAuthQuery,
    useLogoutAllMutation,
    useRefreshAccessTokenMutation
} = authApi;

export const {
    useGetSessionsQuery,
    useDeleteUserSessionMutation
} = sessionsApi;