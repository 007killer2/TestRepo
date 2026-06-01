import {type FC, useMemo} from "react";
import adtLogo from "@frontend/assets/adt_logo.png";
interface AvatarCircleProps {
    avatar?: string;
    className?: string;
    avatarSize?: "small" | "medium" | "big" | string;
    hasLink?: boolean;
    onClick?: () => void;
}

export const AvatarCircle: FC<AvatarCircleProps> = ({
                                                        avatar,
                                                        className,
                                                        avatarSize = "small",
                                                        hasLink = true,
                                                        onClick,
                                                    }) => {
    const fallbackSrc = adtLogo;

    // const isLocalPreview = avatar?.startsWith("blob:") || avatar?.startsWith("data:");
    // const isAbsoluteUrl = avatar?.startsWith("http://") || avatar?.startsWith("https://");


    const imgSrc = useMemo(() => {
        if (!avatar?.trim()) return fallbackSrc;
        if (avatar.startsWith("blob:") || avatar.startsWith("data:")) return avatar;
        if (avatar.startsWith("http://") || avatar.startsWith("https://")) return avatar;
        return avatar.startsWith("/") ? avatar : `/${avatar}`;
    }, [avatar, fallbackSrc]);

    const sizePx = (() => {
        switch (avatarSize) {
            case "small": return 30;
            case "medium": return 90;
            case "big": return 150;
            default: return Number(avatarSize) || 90;
        }
    })();

    // console.log("imgSrc: ", imgSrc);
    const avatarContent = (
        <div
            onClick={onClick}
            className={className}
            style={{
                width: sizePx,
                height: sizePx,
                borderRadius: "50%",
                position: "relative",
                aspectRatio: "1/1",
                cursor: onClick ? "pointer" : "default",
            }}
        >
            {/*<div*/}
            {/*    style={{*/}
            {/*        width: "100%",*/}
            {/*        height: "100%",*/}
            {/*        borderRadius: "50%",*/}
            {/*        backgroundImage: `url(${imgSrc})`,*/}
            {/*        backgroundSize: "cover",*/}
            {/*        backgroundPosition: "center",*/}
            {/*    }}*/}
            {/*/>*/}

            <img src={imgSrc} alt={'avatar'} style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",

            }} loading={'lazy'}/>
        </div>
    );

    if (hasLink) return avatarContent;
    return avatarContent;
};