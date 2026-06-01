import styles from './EntityBadge.module.scss';
import React from "react";

interface EntityBadgeProps {
    image:    React.ReactNode   // <CardImage> или <AvatarCircle> — снаружи
    title:    string
    subtitle: React.ReactNode   // строка или <Badge> — снаружи
}

export const EntityBadge = ({ image, title, subtitle }: EntityBadgeProps) => (
    <div className={styles.entityBadge}>
        <div className={styles.image}>{image}</div>
        <div className={styles.details}>
            <span className={styles.title}>{title}</span>
            <span className={styles.subtitle}>{subtitle}</span>
        </div>
    </div>
)
