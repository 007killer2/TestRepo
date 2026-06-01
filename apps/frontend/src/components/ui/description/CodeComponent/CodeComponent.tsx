import type {CodeBlockDto} from "@repo/shared";
import {Prism as SyntaxHighlighter} from 'react-syntax-highlighter';
import {darcula, materialLight} from 'react-syntax-highlighter/dist/esm/styles/prism';
import {useTheme} from "@frontend/context";
import {useClipboard} from "@frontend/utils/customHooks";
import {CustomButton} from "@frontend/components/inputs";

type CodeComponentProps = {
    data: CodeBlockDto["data"],
    className?: string
}

export const CodeComponent = ({data, className}: CodeComponentProps) => {
    const {appliedMode} = useTheme();
    const {
        copied,
        handleCopy
    } = useClipboard(data.code);



    return (
        <div
            style={{
                position: "relative",
                maxWidth: "100%",
                width: "auto",        // ← вместо 100%
                overflowX: "auto",    // горизонтальный скролл

                borderRadius: 4,
                background: appliedMode === "dark" ? "#2d2d2d" : "#f5f5f5",
            }}
            className={className}
        >
            <CustomButton
                style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    background: "rgba(0,0,0,0.5)",
                    color: "white",
                    border: "none",
                    borderRadius: 4,
                    padding: "4px 8px",
                    cursor: "pointer",
                    fontSize: 12,
                    zIndex: 10,
                }}
                title={copied ? "✓" : "Copy"}
                onClick={handleCopy}
            />

            <SyntaxHighlighter
                language={data.language}
                style={appliedMode === "dark" ? darcula : materialLight}
                showLineNumbers
                wrapLongLines={true}
                customStyle={{
                    margin: 0,
                    minWidth: "100%",
                    boxSizing: "border-box",
                    fontSize: '0.7rem',
                }}

                codeTagProps={{
                    style: {
                        display: "block",
                        whiteSpace: "pre", // сохраняем форматирование
                    },
                }}
            >
                {data.code}
            </SyntaxHighlighter>
        </div>
    );
};