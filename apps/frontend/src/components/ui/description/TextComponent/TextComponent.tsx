import React from "react";
import type {TextBlockDto, TextFragment} from "@repo/shared";

type TextComponentProps = {
    data: TextBlockDto["data"];
    className: string;
}

export const TextComponent = ({data, className}: TextComponentProps) => {
    return (
        <p className={className}>
            {Array.isArray(data)
                ? data.map((frag: TextFragment, index: number) =>
                    frag.text.split("\n").map((line, i) => (
                        <React.Fragment key={`${index}-${i}`}>
                            <span
                                style={{
                                    color: frag.styles?.color,
                                    backgroundColor: frag.styles?.backgroundColor,
                                    fontWeight: frag.styles?.bold ? 'bold' : undefined,
                                    fontStyle: frag.styles?.italic ? 'italic' : undefined,
                                    textDecoration: frag.styles?.underline ? 'underline' : undefined,
                                }}
                            >
                                {line}
                            </span>
                            {i < frag.text.split("\n").length - 1 && <br />}
                        </React.Fragment>
                    ))
                )
                : data
            }
        </p>
    );
    //<p className={className}>{data}</p>
};