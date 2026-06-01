import styles from './ModsPage.module.scss';
import {useEffect} from "react";
import {ModResource} from "@repo/shared";
import {useGetAllResourcesQuery} from "@frontend/api/API";
import {Layout} from "src/components/layouts";
import {ModsList} from "@frontend/components/lists";

export const ModsPage = () => {
    //TODO: Done
    const {data: modsData, isLoading: isModsLoading} = useGetAllResourcesQuery({
        // populated: false,
        // fields: getFields(FIELDS.modBase, ['versions', 'price'])
        page: 1,
        limit: 20,
        type: "mod"
    });
    
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <Layout>
            <div className={styles.Categories}>
                <h1 className={styles.CategoriesHeader}>Модификации</h1>
                {/*<div className={styles.CategoriesContainer}>*/}
                {/*    {isLoading ? <Loader/> : (*/}
                {/*        (mods && mods.length) ? mods.map((mod: ModResponseDto) => (*/}
                {/*            <ModViewCard key={mod.modId} category={mod} />*/}

                {/*        )) : <h2 className={styles.NoCategories}>Модификации отсутствуют</h2>*/}
                {/*    )}*/}
                {/*</div>*/}
                <ModsList modsData={modsData?.items as ModResource[] ?? []} isModsLoading={isModsLoading} limit={-1} />
            </div>
        </Layout>
    )
}