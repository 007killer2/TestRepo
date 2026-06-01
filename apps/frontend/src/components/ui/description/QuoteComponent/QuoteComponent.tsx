import styles from "./QuoteComponent.module.scss";
import type {QuoteBlockDto} from "@repo/shared";

type QuoteComponentProps = {
    data: QuoteBlockDto["data"],
    className?: string
}

export const QuoteComponent = ({data, className = ""}: QuoteComponentProps) => {
    return (
        // <p className={className}>
        //     {data.author}
        //     {data.text}
        // </p>
        <blockquote className={`${styles.quote} ${className}`}>
            <p className={styles.quote__text}>{data.text}</p>
            {data.author && <footer className={styles.quote__author}>{data.author}</footer>}
        </blockquote>
    );
};