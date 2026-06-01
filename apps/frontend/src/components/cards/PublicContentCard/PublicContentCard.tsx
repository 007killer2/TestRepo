import styles from "./PublicContentCard.module.scss";
import {Link} from "react-router-dom";
import {ContentDto} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";
import {CardImage, ProductPrice} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import React from "react";

type ProductCardProps = {
    content: ContentDto,
}

export const PublicContentCard = ({content}: ProductCardProps) => {

    return (
        <Link key={content?.id} to={ROUTES.CONTENTS.DETAIL.build({contentId: content?.id || ''})} className={styles.publicContentCard}>
            <CardImage src={content.images[0]}/>
            <p title={content.title} className={styles.contentCardTitle}>{content.title}</p>
            <Badge label={content.contentType} variant={content.contentType}/>
            <ProductPrice price={content.price}/>

        </Link>
    )
};