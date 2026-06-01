import styles from './ModPage.module.scss';
import {useEffect} from "react";
import adtLogo from "@frontend/assets/adt_logo.png"
import {useAppParams} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetAllContentsQuery, useGetResourceByIdQuery} from "@frontend/api/API";
import {Layout} from "src/components/layouts";
import {DescriptionComponent, ExpandableText, Loader} from "@frontend/components/ui";
import {BACKEND_URL} from "@frontend/utils/constants";
import {ProductPrice} from "@frontend/components/resource";
import {SortControlPanel} from "@frontend/components/controls";
import {ContentsList} from "@frontend/components/lists";



export const ModPage = () => {
    const { resourceId } = useAppParams(ROUTES.RESOURCES.CATEGORY);

    //TODO: Done
    const {data: mod} = useGetResourceByIdQuery({id: resourceId || "",
        // type: "mod"
    });

    const {data: contents, isLoading: isContentsLoading, isSuccess: isContentSuccess} = useGetAllContentsQuery(
        {
            resourceId: resourceId ?? "",
            limit: 20,
            page: 1
        });
    // const authors = null;// useAppSelector(state => selectAuthorsByMod(state, modId ?? "unknown"));

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <Layout>
            <div className={styles.Category}>
                {!mod ? <Loader /> : (
                    <div>
                        <img
                            // src={`${BACKEND_URL}/${mod?.images[0]}`}
                            style={{width: '100%', height: "500px", borderRadius: '16px', objectFit: 'cover'}}
                            src={mod.images[0] ? `${BACKEND_URL}${mod.images[0]}` : adtLogo}
                            alt={mod.slug}
                            loading="lazy"
                        />
                        <h1 className={styles.CategoryHeader}>{mod.name}</h1>
                        <div className={styles.ModInfoContainer}>
                            <div>
                                <h2>Описание: </h2>
                                {/*<h3 dangerouslySetInnerHTML={{__html: formattedContent}}></h3>*/}
                                <ExpandableText textClass={styles.modInfoDesc} maxHeight={130}>
                                    <DescriptionComponent blocks={mod?.desc} />
                                </ExpandableText>
                            </div>
                            <div>
                                <h2>Авторы: </h2>
                            </div>

                            {/*<div>*/}
                            {/*    {mod.versions && mod.versions.length > 0 && (*/}
                            {/*        mod.versions.map((version) => (*/}
                            {/*            <VersionBadge key={version} version={version} />*/}
                            {/*        ))*/}
                            {/*    )}*/}
                            {/*</div>*/}
                            <div>
                                <ProductPrice title={"Цена: "} price={mod?.price}/>
                            </div>
                            <p>Текстуры и модели могут отличаться от тех что изображены на сайте*</p>
                        </div>
                        {/*<WarningComponent modid={mod?.modId}/>*/}
                        <SortControlPanel showModsOptions={mod.name === "TMI"}/>

                        {isContentsLoading && <Loader />}
                        {isContentSuccess && <ContentsList contents={contents.items} isContentsLoading={isContentsLoading}/>}
                    </div>
                )}
            </div>
        </Layout>
    )
}