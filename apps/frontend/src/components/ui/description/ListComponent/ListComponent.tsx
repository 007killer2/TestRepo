import styles from "./ListComponent.module.scss";
import type {JSX} from "react";
import {GenericListItemDto, GenericListBlockDto} from "@repo/shared";

type ListComponentProps = {
    data: GenericListBlockDto["data"],
    className?: string
}

export const ListComponent = ({data, className}: ListComponentProps) => {
    const renderItems = (items: GenericListItemDto[], ordered: boolean, isChecklist = false): JSX.Element => {
        const ListTag = ordered ? "ol" : "ul";

        console.log("isChecklist: ", isChecklist);

        return (
            <ListTag className={`${styles.listComponent} ${className}`}>
                {items.map((item, idx) => {
                    console.log("ListComponent: ", item);
                    return <li key={idx}>
                        {isChecklist ? (
                            <label>
                                <input type="checkbox" checked={item.meta?.checked ?? false} readOnly/> {item.content}
                            </label>
                        ) : (
                            item.content
                        )}
                        {item.items && item.items.length > 0 &&
                            renderItems(item.items, ordered, isChecklist)
                        }
                    </li>
                })}
            </ListTag>
        );
    };

    console.log("ListComponent: ", data);

    const isChecklist = (data as any).items?.[0]?.meta !== undefined; // простой способ определить чеклист
    return renderItems(data.items, (data as any).ordered ?? false, isChecklist);
};