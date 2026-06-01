import styles from './SectionSeparator.module.scss';
import {Link} from "react-router-dom";

type SectionSeparatorProps = {
    sectionName: string;
    path: string;
    fullSectionName: string;
}

export const SectionSeparator = ({sectionName, path, fullSectionName}: SectionSeparatorProps) => {
    return (
        <div className={styles.CategoriesPanel}>
            <h2 className={styles.CategoriesHeader}>{sectionName}</h2>
            <hr/>
            <Link className={styles.AllCategoriesLink} to={path}>
                <span className={styles.AllCategoriesLinkSpan}>{fullSectionName}</span>
            </Link>
        </div>
    )
}