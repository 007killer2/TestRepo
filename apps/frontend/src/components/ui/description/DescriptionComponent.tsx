import styles from "./DescriptionComponent.module.scss";
import type {DescriptionBlockDto} from "@repo/shared";
import {EnumDescriptionType} from "@repo/shared";
import {
    CodeComponent,
    HeaderComponent, HTMLComponent,
    ImageComponent,
    ListComponent, QuoteComponent, TableComponent,
    TextComponent,
    YouTubeComponent
} from "@frontend/components/ui";

type DescriptionComponentProps = {
    blocks: DescriptionBlockDto[];
    className?: string; // доп. класс для внешнего контейнера
    blockClassNames?: Partial<Record<DescriptionBlockDto['type'], string>>; // кастомные классы для блоков
}

export const DescriptionComponent = ({blocks, className = styles.description, blockClassNames = { // значение по умолчанию
    text: styles.description__text,
    image: styles.description__image,
    youtube: styles.description__youtube,
    header: styles.description__header,
    list: styles.description__list,
    checklist: styles.description__list,
    code: styles.description__code,
    table: styles.description__table,
    quote: styles.description__quote,
    html: styles.description__html,
},}: DescriptionComponentProps) => {
    if (!blocks || blocks.length === 0) return <p>No Description</p>;

    return (
        <div className={className}>
            {blocks.map((block, index) => {
                const extraClass = blockClassNames?.[block.type] || '';

                switch (block.type) {
                    case EnumDescriptionType.TEXT:
                        return <TextComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.IMAGE:
                        return <ImageComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.YOUTUBE:
                        return <YouTubeComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.HEADER:
                        return <HeaderComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.LIST:
                        return <ListComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.CHECKLIST:
                        return <ListComponent key={index} data={block.data} className={extraClass} />;
                    case EnumDescriptionType.CODE:
                        return <CodeComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.TABLE:
                        return <TableComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.QUOTE:
                        return <QuoteComponent key={index} data={block.data} className={extraClass}/>;
                    case EnumDescriptionType.HTML:
                        return <HTMLComponent key={index} data={block.data} className={extraClass}/>;
                    default:
                        return <div key={index}>Unsupported block type</div>;
                }
            })}
        </div>
    );
};