import styles from "./JsonEditor.module.scss";
import React, {useState} from "react";
import CodeMirror from '@uiw/react-codemirror';
import { EditorView } from '@codemirror/view';
import { json } from '@codemirror/lang-json';
import {DescriptionBlockDto} from "@repo/shared";
import {WandMagicIcon} from "@frontend/components/icons";


interface JsonEditorProps {
    value?: DescriptionBlockDto[];
    onChange: (data: DescriptionBlockDto[]) => void;
    schema?: any;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({value, onChange, schema}) => {
    const [code, setCode] = useState(() => JSON.stringify(value, null, 4));
    const [error, setError] = useState<string | null>(null);

    const handleUpdate = (newCode: string) => {
        setCode(newCode);
        try {
            const parsed = JSON.parse(newCode || '[]');

            if (!schema) {
                setError(null);
                onChange(parsed);
                return;
            }

            const result = schema.safeParse(parsed);

            if (!result.success) {
                // 1. Извлекаем список проблем (issues)
                const { issues } = result.error;

                // 2. Проверяем, что ошибки вообще есть (на всякий случай)
                if (issues.length === 0) {
                    setError("Неизвестная ошибка валидации");
                    return;
                }

                // 3. Работаем с первой ошибкой через деструктуризацию
                const [firstError] = issues;

                // 4. Формируем понятный путь
                const readablePath = firstError.path
                    .map((p: any) => (typeof p === 'number' ? `Элемент ${p + 1}` : p))
                    .join(' → ');

                setError(`${readablePath}: ${firstError.message}`);
                return;
            }

            setError(null);
            onChange(parsed);

        } catch (e: any) {
            // Ловим ошибки синтаксиса JSON.parse
            setError(`Синтаксическая ошибка: ${e.message}`);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.jsonToolbar}>

                <button type="button" onClick={() => handleUpdate(JSON.stringify(JSON.parse(code), null, 4))}
                        className={styles.prettifyBtn} title={'Prettify json'}>
                    {/*Prettify*/}
                    <WandMagicIcon size={"18"} />
                </button>
            </div>

            <CodeMirror
                value={code}
                height="400px"
                width="100%"
                maxWidth={"100%"}
                theme={"dark"}
                extensions={[
                    json(),
                    EditorView.lineWrapping // Это заставит длинные строки переноситься
                ]}
                // extensions={[json()]}
                onChange={(value) => handleUpdate(value)}
                style={{fontSize: '13px'}}
            />

            {error && <div className={styles.errorBanner}>{error}</div>}
        </div>
    );
};