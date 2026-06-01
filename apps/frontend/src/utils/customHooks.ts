import {type TypedUseSelectorHook, useDispatch, useSelector} from "react-redux";
import {type ReactNode, useEffect, useLayoutEffect, useRef, useState} from "react";
import {toast} from "react-toastify";
import {useNavigate, useParams} from "react-router-dom";
import {AppDispatch, RootState} from "@frontend/store/adtStore";
import {sessionsApi} from "@frontend/api/API";
import {handleLogout} from "@frontend/utils/utils";
import {ExtractRouteParams} from "@frontend/utils/routeHelpers";

type Options = {
    delay?: number;
    position?: "top" | "bottom" | "left" | "right";
};

export const useTooltipTrigger = (_content: ReactNode, _options?: Options) => {
    // const { showTooltip, hideTooltip } = useTooltip();
    // const { delay = 200, position = "top" } = options || {};
    //
    // let timeoutRef: number | null = null;
    //
    const onMouseEnter = (_e: any) => {
        // const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        // timeoutRef = window.setTimeout(() => {
        //     showTooltip(content, rect, position);
        // }, delay);
    };

    const onMouseLeave = () => {
        // if (timeoutRef) {
        //     clearTimeout(timeoutRef);
        //     timeoutRef = null;
        // }
        // hideTooltip();
    };

    const onClick = () => {
        // if (timeoutRef) {
        //     clearTimeout(timeoutRef);
        //     timeoutRef = null;
        // }
        // hideTooltip();
    };

    return { onMouseEnter, onMouseLeave, onClick };
};


export const useClipboard = (text: string) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = text;
                textarea.style.position = "fixed"; // чтобы не скроллил
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.focus();
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopied(true);
            toast.success("Код скопирован", {
                autoClose: 3000
            })
            setTimeout(() => setCopied(false), 1500);
        } catch (err) {
            console.error("Ошибка при копировании:", err);
        }
    };

    return {
        copied,
        setCopied,
        handleCopy
    }
}


export const useProfileOwnership = () => {
    const {userId} = useParams();

    const currentUserId = useAppSelector((state) => state.authReducer.userData?.id);

    const isMyProfile = userId === currentUserId;

    return {isMyProfile, currentUserId, profileId: userId};

}

export const useAppDispatch = () => useDispatch<AppDispatch>();

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;


// export const logout = () => {
//     useAppDispatch(authActions.clearAuth());
//     api.util.resetApiState(); // RTK Query
//     navigate('/login');
// };

export const useDeleteSession = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [deleteUserSession] = sessionsApi.useDeleteUserSessionMutation();
    const currentSessionId = useAppSelector(state => state.authReducer.sessionId);

    const handleDelete = async (sessionId: string) => {
        try {
            const result = await deleteUserSession({ sessionId }).unwrap();
            toast.success(result.message, { autoClose: 3000 });

            if (sessionId === currentSessionId) {
                handleLogout(dispatch, navigate);
            }
        } catch (error: any) {
            toast.error(error.data?.message || 'Ошибка удаления сессии', { autoClose: 3000 });
        }
    };

    return handleDelete;
};


export const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth <= 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);
    return isMobile;
};


export function useAppParams<TRoute extends { build: (params: any) => string }>(
    _route: TRoute
) {
    // console.log("useParams() as ExtractRouteParams<TRoute>: ", useParams() as ExtractRouteParams<TRoute>);
    return useParams() as ExtractRouteParams<TRoute>;
}