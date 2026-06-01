import type {HTMLBlockDto} from "@repo/shared";
import {darcula, materialLight} from "react-syntax-highlighter/dist/esm/styles/prism";
import {Prism as SyntaxHighlighter} from "react-syntax-highlighter";
import {useTheme} from "@frontend/context";
import {useClipboard} from "@frontend/utils/customHooks";
import {CustomButton} from "@frontend/components/inputs";

type HTMLComponentProps = {
    data: HTMLBlockDto["data"],
    className?: string
}

export const HTMLComponent = ({data, className}: HTMLComponentProps) => {
    const {appliedMode} = useTheme();
    const {
        copied,
        handleCopy
    } = useClipboard(data);

    return (
        <div style={{position: "relative"}} className={className}>
            <CustomButton style={{
                position: "absolute",
                top: "8px",
                right: "8px",
                background: "rgba(0,0,0,0.5)",
                color: "white",
                border: "none",
                borderRadius: "4px",
                padding: "4px 8px",
                cursor: "pointer",
                fontSize: "12px",
                zIndex: 70
            }} title={copied ? "✓" : "Copy"} onClick={handleCopy}/>
            <SyntaxHighlighter language={"html"} style={appliedMode === 'dark' ? darcula : materialLight}
                               showLineNumbers={true} wrapLongLines={true}>
                {data}
            </SyntaxHighlighter>
        </div>
    );
};