import styles from "./ContentsPage.module.scss";
import {useGetAllContentsQuery, useGetAllResourcesQuery} from "@frontend/api/API";
import {Layout} from "src/components/layouts";
import {SortControlPanel} from "@frontend/components/controls";
import {ContentsList} from "@frontend/components/lists";
import {useState} from "react";
import {useContentFilters, useResourceFilters} from "@frontend/hooks";
import {EnumEntityStatus} from "@repo/shared";


export const ContentsPage = () => {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);
    //TODO: Done
    // const {data: contents, isLoading: isContentsLoading} = useGetAllContentsQuery({
    //     limit: limit,
    //     page: page
    // });

    const { filters, setFilter, setFilters } = useContentFilters();


    const { data, isLoading } = useGetAllContentsQuery({
        contentStatus: EnumEntityStatus.PUBLISHED ?? undefined,
        // javaVersion:    filters.javaVersion    ?? undefined,
        // serverCore:     filters.serverCore     ?? undefined,
        // modLoader:      filters.modLoader      ?? undefined,
        search:         filters.search         || undefined,
        orderBy:        filters.orderBy        ?? undefined,
        page:           filters.page,
        limit:          limit,
    })

    return (
        <Layout>
            <div className={styles.Category}>
                <div>
                    <h1 className={styles.CategoryHeader}>Весfь контент</h1>
                    <SortControlPanel filters={filters} setFilter={setFilter} setFilters={setFilters}/>

                    <ContentsList contents={data?.items ?? []} isContentsLoading={isLoading}/>
                </div>
            </div>
        </Layout>
    )
}