import styles from "./ContentPage.module.scss";
import {useEffect} from "react";
import {useAppParams} from "@frontend/utils/customHooks";
import {ROUTES} from "@frontend/routes/routes";
import {useGetContentByIdQuery} from "@frontend/api/API";
import {getFields} from "@frontend/utils/utils";
import {FIELDS} from "@frontend/utils/constants";
import {Layout} from "src/components/layouts";
import {DescriptionComponent, ExpandableText, Loader, Pagination} from "@frontend/components/ui";

export const ContentPage = () => {
    const { contentId } = useAppParams(ROUTES.CONTENTS.DETAIL);
    // const {status} = useAppSelector(state => state.contentsReducer);
    //TODO: Done
    const {data: content, isLoading} = useGetContentByIdQuery({
        id: contentId!,
        populated: true,
        fields: getFields(FIELDS.contentBase)
    });

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // `http://192.168.2.48:3000${src}`
    return (
        <Layout>

            <div className={styles.ProductFullBlock}>
                {isLoading ? (
                    <Loader />
                ) : (
                    content && (
                        <div className={styles.ProductFull}>
                            <div>
                                <Pagination images={content.images}/>
                            </div>
                            <div className={styles.ProductFullInfoContainer}>
                                <h2>{content?.title}</h2>
                                <div className={styles.ProductFullPriceInfo}>
                                    {/*<p className={styles.ProductDPrice}>€{product.discont_price ? product.discont_price : product.price}</p>*/}
                                    {/*{product.discont_price &&*/}
                                    {/*    <p className={styles.ProductPrice}>€{product.price}</p>}*/}
                                    {/*{product.discont_price &&*/}
                                    {/*    <p className={styles.ProductDiscount}>*/}
                                    {/*        -{Math.round(((product.price - product.discont_price) * 100) / product.price)}%*/}
                                    {/*    </p>*/}
                                    {/*}*/}
                                </div>
                                {/*<div className={styles.ProductFullControlPanel}>*/}
                                {/*    <AddToCartBtn onClick={handleClick} title={isInCart ? "Удалить из корзины" : "Добавить в корзину"} product={product} />*/}
                                {/*</div>*/}
                                <div className={styles.ProductFullDescContainer}>
                                    <h4 className={styles.ProductFullDescHeader}>Описание</h4>
                                    <div className={styles.ProductFullDescOverflowContainer}>
                                        <ExpandableText textClass={styles.ProductFullDescPar} maxHeight={130} >
                                            <DescriptionComponent blocks={content.desc} />
                                        </ExpandableText>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>
        </Layout>
    );
};