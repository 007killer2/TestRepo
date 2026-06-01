import type {JSX} from "react";
import type {HeaderBlockDto} from "@repo/shared";

type HeaderComponentProps = {
    data: HeaderBlockDto["data"],
    className?: string
}

export const HeaderComponent = ({data, className}: HeaderComponentProps) => {
    const Tag = `h${data.level || 1}` as keyof JSX.IntrinsicElements;
    return (
        <Tag className={className}>{data.text}</Tag>
    );
};