import {configureStore, EnhancedStore} from "@reduxjs/toolkit";
import {authApi, sessionsApi, shopApi} from "@frontend/api/API";
import authReducer from "@frontend/store/authReducer";
import {localCartMiddleware} from "@frontend/middlewares/localCartMiddleware";

const rootReducer: EnhancedStore = configureStore({
    reducer: {
        [shopApi.reducerPath]: shopApi.reducer,
        [authApi.reducerPath]: authApi.reducer,
        [sessionsApi.reducerPath]: sessionsApi.reducer,
        authReducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware()
        .concat(localCartMiddleware)
        .concat(shopApi.middleware)
        .concat(authApi.middleware)
        .concat(sessionsApi.middleware)
});

export type RootState = ReturnType<typeof rootReducer.getState>;
export type AppDispatch = typeof rootReducer.dispatch;

export default rootReducer;