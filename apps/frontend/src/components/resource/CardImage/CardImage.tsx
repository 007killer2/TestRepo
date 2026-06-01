import styles from "./CardImage.module.scss";
import React, {type ImgHTMLAttributes, type SyntheticEvent} from "react";
import adtLogo from "@frontend/assets/adt_logo.png";
import {BACKEND_URL} from "@frontend/utils/constants";



interface CardImageProps extends ImgHTMLAttributes<HTMLImageElement> {
    src?: string;
    alt?: string;
    className?: string;
}

export const CardImage  = React.memo( ({ src, alt = 'Изображение', className = ""}: CardImageProps) => {
    const handleError = (e: SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = adtLogo;
    };

    // console.log("src: ", src);
    return (
        <div className={`${styles.cardImage} ${className}`}>
            <img
                src={src ? `${BACKEND_URL}${src}` : adtLogo}
                alt={alt}
                onError={handleError}
                loading="lazy"
            />
        </div>
    );
});