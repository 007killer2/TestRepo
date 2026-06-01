import styles from "./ModViewCard.module.scss";
import {Link} from "react-router-dom";
import {ModResource} from "@repo/shared";
import {ROUTES} from "@frontend/routes/routes";
import {CardImage, ProductPrice} from "@frontend/components/resource";

export interface ModCardProps {
    mod: ModResource;
}


export const ModViewCard = ({mod}: ModCardProps) => {

    ///mods/${category.modId}
    return (
        <Link key={mod.slug} to={ROUTES.RESOURCES.CATEGORY.build({resourceId: mod.slug})} className={styles.CategoryCard}>
            {/*<img*/}
            {/*    src={imgSrc}*/}
            {/*    alt={category.modName}*/}
            {/*    loading="lazy"*/}
            {/*    style={{ width: '100%', height: '100%', borderRadius: '16px' }}*/}
            {/*    onError={(e) => {*/}
            {/*        e.currentTarget.onerror = null; // предотвращаем бесконечный цикл*/}
            {/*        setImgSrc(fallbackSrc);*/}
            {/*    }}*/}
            {/*/>*/}
            <CardImage src={mod.images[0]}  />
            <h4 className={styles.categoryName}>{mod.name}</h4>
            <h5>{mod.slug}</h5>
            {/*<VersionBadge version={mod.versions[0]} />*/}
            <ProductPrice price={mod.price} />
        </Link>
    )
}