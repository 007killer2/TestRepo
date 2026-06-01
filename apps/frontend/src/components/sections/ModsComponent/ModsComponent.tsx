import styles from './ModsComponent.module.scss';
import {ModResource} from "@repo/shared";
import {useGetAllResourcesQuery} from "@frontend/api/API";
import {ROUTES} from "@frontend/routes/routes";
import {ModsList} from "@frontend/components/lists";
import { SectionSeparator } from '@frontend/components/ui';



export const ModsComponent = () => {
    //TODO: Done
    const {data: modsData, isLoading: isModsLoading} = useGetAllResourcesQuery({
        // populated: false,
        // fields: getFields(FIELDS.modBase, ['versions', 'price'])
        limit: 4,
        type: "mod"
    });

    return (
        <section className={styles.modsComponent}>
            <SectionSeparator sectionName="Модификации" path={ROUTES.RESOURCES.ROOT.path} fullSectionName="Все модификации" />

            <ModsList modsData={modsData?.items as ModResource[] ?? []} isModsLoading={isModsLoading} limit={4}/>
        </section>
    )
}