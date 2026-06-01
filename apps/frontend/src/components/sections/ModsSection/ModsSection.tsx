import styles from "./ModsSection.module.scss";
import {ModResource} from "@repo/shared";

import {ModsSelectSection} from "@frontend/components/formSections";
import {SectionWrapper} from "@frontend/components/wrappers";

type ModsSectionProps = {
    mods?: ModResource[];
}

export const ModsSection = ({mods = []}: ModsSectionProps) => {
    return (
        <SectionWrapper className={styles.sectionMods} title={"Mods"} legendLevel={3} >
            <ModsSelectSection
                multiply={true}
                name={"mods"}
                mods={mods}
            />
        </SectionWrapper>
    );
};