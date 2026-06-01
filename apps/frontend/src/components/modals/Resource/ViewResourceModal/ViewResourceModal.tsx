import styles from "./ViewResourceModal.module.scss";
import {useGetResourceByIdQuery} from "@frontend/api/API";
import {ModalComponent} from "@frontend/components/modals";
import {DescriptionComponent, Loader, Pagination} from "@frontend/components/ui";
import {getFormattedData} from "@frontend/utils/utils";
import {DependenciesBadge} from "@frontend/components/badges";
import {SectionWrapper} from "@frontend/components/wrappers";
import {SlimContentCard, SlimUserCard} from "@frontend/components/cards";
import {useModal} from "@frontend/context";


type ViewResourceProps = {
    resourceId: string;
    onClose: () => void;
}

export const ViewResourceModal = ({resourceId, onClose}: ViewResourceProps) => {

    //TODO: Done
    const {data: modData, isSuccess} = useGetResourceByIdQuery({
        id: resourceId,
        // populated: true,
        // fields: getFields(FIELDS.modFull),//['id', 'modId', 'modName', 'images', 'desc', 'versions', 'dependencies', 'authors', 'contents', 'createdAt', 'updatedAt'],
        // nestedFields: {
        //     contents: getFields(FIELDS.contentBase, ['createdAt', 'updatedAt'], ['modId']),//['id', 'title', 'contentType', 'createdAt', 'updatedAt'],
        //     authors: ['userId', 'role']//getFields(FIELDS.authorBase, ['createdAt', 'updatedAt']),//['id', 'username', 'role', 'avatar', 'createdAt', 'updatedAt'],
        //     // dependencies: ['modId', 'modName', 'isRequired', 'reason']
        // }
    });

    // const { contents: contentsWithModName } = useContentsFromMod(modId,
    //     getFields(FIELDS.modFull),//['id', 'modId', 'modName', 'images', 'authors', 'contents', 'createdAt', 'updatedAt'],
    //     {
    //         contents: getFields(FIELDS.contentBase, ['createdAt', 'updatedAt'], ['modId']),//['id', 'title', 'contentType', 'createdAt', 'updatedAt', 'images'],
    //         authors: getFields(FIELDS.authorBase, ['createdAt', 'updatedAt']),//['id', 'username', 'role', 'avatar', 'createdAt', 'updatedAt']
    //         // dependencies: ['modId', 'modName', 'isRequired', 'reason']
    //     }
    // );

    const {openModal} = useModal();

    return (
        <ModalComponent size={"lg"} onClose={onClose} title={"Mod info"}>
            { isSuccess ? (
                <div className={styles.modal}>
                    <div className={styles.resourceCard}>

                        <div className={styles.header}>
                            <div className={styles.gallery}>
                                <Pagination images={modData.images}/>
                            </div>

                            <div className={styles.info}>
                                <h2>{modData.name}</h2>

                                <div className={styles.meta}>
                                    <span>ID: {modData.id}</span>
                                    <span>Slug: {modData.slug}</span>
                                    <span>Status: {modData.resourceStatus}</span>
                                    <span>Dev: {modData.devStatus}</span>
                                </div>

                                <p className={styles.shortDesc}>{modData.shortDesc}</p>

                                <div className={styles.dates}>
                                    <span>Created: {getFormattedData(modData.createdAt)}</span>
                                    <span>Updated: {getFormattedData(modData.updatedAt)}</span>
                                </div>
                            </div>

                        </div>

                        <div className={styles.section}>
                            <h3>Dependencies</h3>

                            <div className={styles.sectionGrid}>
                                {modData.relations?.length
                                    ? modData.relations.map(dep => (
                                        <DependenciesBadge key={dep.resourceId} dep={dep}/>
                                    ))
                                    : <p>No dependencies</p>}
                            </div>
                        </div>

                        <div className={styles.section}>
                            <h3>Team</h3>

                            <div className={styles.sectionGrid}>
                                {modData.authors?.length
                                    ? modData.authors.map(a => (
                                        <SlimUserCard userData={a} openModal={openModal}/>
                                    ))
                                    : <p>No contents</p>}
                            </div>

                        </div>

                        <div className={styles.section}>
                            <h3>Contents</h3>

                            <div className={styles.sectionGrid}>
                                {modData.contents?.length
                                    ? modData.contents.map(c => (
                                        <SlimContentCard contentData={c}/>
                                    ))
                                    : <p>No contents</p>}
                            </div>

                        </div>

                        <div className={styles.section}>
                            <SectionWrapper title={"Description"} legendLevel={2}>
                                <DescriptionComponent blocks={modData.desc}/>
                            </SectionWrapper>
                        </div>

                    </div>
                </div>
            ) : (
                <div>
                    <Loader/>
                </div>
            )}
        </ModalComponent>
    );
};