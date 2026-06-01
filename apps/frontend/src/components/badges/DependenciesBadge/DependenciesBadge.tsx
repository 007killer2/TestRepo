import styles from "./DependenciesBadge.module.scss";
import type {RelationDto} from "@repo/shared";

type DependenciesBadgeProps = {
    dep: RelationDto;
}

export const DependenciesBadge = ({dep}: DependenciesBadgeProps) => {

    const relationClass = {
        REQUIRED: styles.required,
        OPTIONAL: styles.optional,
        INCOMPATIBLE: styles.incompatibl,
        EMBEDDED: styles.incompatibl,
        REPLACES: styles.incompatible
    }[dep.relationType] ?? styles.optional;

    const sourceClass = {
        INTERNAL: styles.internal,
        EXTERNAL: styles.external,
        RAW: styles.raw
    }[dep.sourceType];

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <div className={styles.titleBlock}>
                    <h4 className={styles.name}>{dep.name}</h4>
                    <span className={`${styles.sourceBadge} ${sourceClass}`}>
            {dep.sourceType}
          </span>
                </div>

                <span className={`${styles.relationBadge} ${relationClass}`}>
          {dep.relationType}
        </span>
            </div>

            <div className={styles.meta}>
                <div className={styles.row}>
                    <span className={styles.label}>Version</span>
                    <span className={styles.value}>{dep.versionRange}</span>
                </div>

                {dep.reason && (
                    <div className={styles.row}>
                        <span className={styles.label}>Reason</span>
                        <span className={styles.value}>{dep.reason}</span>
                    </div>
                )}
            </div>

            {dep.sourceType === "INTERNAL" && (
                <div className={styles.section}>
                    <div className={styles.row}>
                        <span className={styles.label}>Resource type</span>
                        <span className={styles.value}>{dep.resourceType}</span>
                    </div>

                    <div className={styles.row}>
                        <span className={styles.label}>Resource ID</span>
                        <span className={styles.valueMono}>{dep.resourceId}</span>
                    </div>
                </div>
            )}

            {dep.sourceType === "EXTERNAL" && (
                <div className={styles.section}>
                    <div className={styles.row}>
                        <span className={styles.label}>Resource type</span>
                        <span className={styles.value}>{dep.resourceType}</span>
                    </div>

                    <div className={styles.row}>
                        <span className={styles.label}>External</span>
                        <a
                            href={dep.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.link}
                        >
                            Open resource
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
};