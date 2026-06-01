import styles from "./ModsList.module.scss";
import type {JSX} from "react";
import {ModResource} from "@repo/shared";
import {Loader} from "@frontend/components/ui";
import {FullModCard, ModViewCard} from "@frontend/components/cards";

type ModsListProps = {
    modsData: ModResource[] | undefined,
    isModsLoading: boolean,
    limit?: number,
    populated?: boolean,
    cardType?: "admin" | "public"
}

function getRandomNMods<T>(array: T[] | undefined, limit: number = -1): T[] {
    if (!array) return [];
    if (limit === -1 || limit >= array.length) return [...array];

    // Перемешиваем копию массива (Fisher–Yates shuffle)
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, limit);
}

export const ModsList = ({modsData, isModsLoading, limit = -1, cardType = "public"}: ModsListProps) => {


    const mods = getRandomNMods(modsData, limit);


    const renderCard = (cardType: "admin" | "public", mod: ModResource): JSX.Element => {
        switch (cardType) {
            case "admin":
                return <FullModCard key={mod.slug} mod={mod}/>
            case "public":
                return <ModViewCard key={mod.slug} mod={mod}/>
            default:
                return <ModViewCard key={mod.slug} mod={mod}/>
        }
    }

    return (
        <div className={styles.modsListContainer}>
            {isModsLoading ? <Loader/> : (
                (mods && mods.length) ? mods.map((mod) => (
                    // <ModViewCard key={mod.modId} mod={mod}/>
                    renderCard(cardType, mod)
                )) : <h2 className={styles.NoCategories}>Модификации отсутствуют</h2>
            )}
        </div>
    );
};