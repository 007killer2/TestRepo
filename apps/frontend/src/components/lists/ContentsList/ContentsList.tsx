import styles from "./ContentsList.module.scss";
import {ContentDto} from "@repo/shared";
import {Loader} from "@frontend/components/ui";
import {PublicContentCard} from "@frontend/components/cards";

type ContentsListProps = {
    contents: ContentDto[] | undefined;
    isContentsLoading: boolean;
    error?: any;
}

export const ContentsList = ({contents, isContentsLoading, error}: ContentsListProps) => {

    return (
        <div className={styles.contentsList}>
            <div className={styles.categoryProductsContainer}>

                {isContentsLoading && <Loader/>}

                {error && <h2 className={styles.NoProducts}>{error}</h2>}

                {(contents && contents.length) ? contents.map((content) => (
                        <PublicContentCard key={content.id} content={content}/>
                )) : <h2 className={styles.NoProducts}>Контент отсутствует</h2>}
            </div>
            {/*<h2 className={styles.ProductsCount}>Всего контента: {contents?.length}</h2>*/}
        </div>
    );
};