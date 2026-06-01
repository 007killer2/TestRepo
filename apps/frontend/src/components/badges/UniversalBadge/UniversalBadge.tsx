import styles from "./UniversalBadge.module.scss";

type UniversalBadgeProps = {
    str: string;
    badgeStyles?: {
        backgroundColor?: string;
        textColor?: string;
    }
}

export const UniversalBadge = ({str, badgeStyles = {backgroundColor: "", textColor: ""}}: UniversalBadgeProps) => {
    return (
        <div
            style={{ backgroundColor: badgeStyles.backgroundColor}}
            className={styles.universalBadge}>
            {/*{str ?? "Unknown"}*/}
            <span style={{color: badgeStyles.textColor}}>{str ?? "Unknown"}</span>
        </div>
    );
};