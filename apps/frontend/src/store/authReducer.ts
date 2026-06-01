import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import {SignUpResponseDto} from "@repo/shared";
import {authApi} from "@frontend/api/API";

interface IAuthData {
    userData: SignUpResponseDto["authorizedUser"] | null;
    accessToken: string | null;
    authChecked: boolean;
    sessionId: string | null;
    error: any;
}
const initialData: IAuthData = {
    userData: null,
    accessToken: null,
    authChecked: false,
    sessionId: null,
    error: null
}

const authSlice = createSlice({
    name: "authSlice",
    initialState: initialData,
    reducers: {
        setCredentials: (state, action) => {
            state.userData = action.payload.authorizedUser;
            state.accessToken = action.payload.accessToken;
        },
        setAccessToken: (state, action: PayloadAction<string>) => {
            state.accessToken = action.payload;
        },
        setAuthChecked: (state, action: PayloadAction<boolean>) => {
            state.authChecked = action.payload;
        },
        setUserData: (state, action: PayloadAction<SignUpResponseDto["authorizedUser"]>) => {
            // console.log("state: ", state);
            // console.log("action: ", action);
            state.userData = action.payload;
        },
        logout: (state) => {
            // console.log("state: ", state);
            state.userData = null;
            state.accessToken = null;
            state.authChecked = true;
            state.sessionId = null;
            // console.log("state2: ", state);
        }
    },
    extraReducers: (builder) => {
        builder.addMatcher(
            authApi.endpoints.login.matchFulfilled,
            (state, action) => {
                state.userData = null;
                // console.log("state.userData: ", state.userData);
                // console.log("action.payload: ", action.payload);
                state.userData = action.payload.authorizedUser;
                state.accessToken = action.payload.accessToken;
                state.authChecked = true;
                state.sessionId = action.payload.sessionId;
                state.error = null;
            }
        );
        builder.addMatcher(
            authApi.endpoints.refreshAccessToken.matchFulfilled,
            (state, action) => {
                // console.log("action.payload.authorizedUser: ", action.payload.authorizedUser);
                state.accessToken = action.payload.accessToken;
                state.userData = action.payload.authorizedUser;
                state.authChecked = true;
                state.sessionId = action.payload.sessionId;
                state.error = null;
            }
        );
        builder.addMatcher(
            authApi.endpoints.refreshAccessToken.matchRejected,
            (state, action) => {
                state.authChecked = true;
                state.accessToken = null;
                state.userData = null;
                state.sessionId = null;
                state.error = action.payload;
            }
        );
    }
});

export const {logout, setAccessToken, setUserData, setAuthChecked, setCredentials } = authSlice.actions;
export default authSlice.reducer;