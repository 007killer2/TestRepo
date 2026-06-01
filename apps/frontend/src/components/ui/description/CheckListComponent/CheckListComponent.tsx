// import styles from "./CheckListComponent.module.scss";

import type {ChecklistBlockDto} from "@repo/shared";

type CheckListComponentProps = {
    data: ChecklistBlockDto["data"];
    className?: string;
}

/**
 * @deprecated
 */
export const CheckListComponent = ({ data, className }: CheckListComponentProps) => {
    return (
        <ul className={className}>
            {data.items.map((item, idx) => (
                <li key={idx}>
                    {/*<input id={String(idx)} name={String(idx)} type="checkbox" checked={item.checked} readOnly disabled={true} />*/}
                    {/*<CustomInput  name={String(idx)} type="checkbox" value={item.checked} disabled={true} />*/}
                    {/*{item.text}*/}
                    {item.content}
                </li>
            ))}
        </ul>
    );
};