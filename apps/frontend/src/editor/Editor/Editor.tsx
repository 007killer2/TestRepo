import styles from "./Editor.module.scss";
import React, {useEffect, useMemo, useRef} from 'react';
import EditorJS, {type OutputData} from '@editorjs/editorjs';
import Paragraph from "@editorjs/paragraph";
import Header from "@editorjs/header";
import Index from "@editorjs/table";
import CodeTool from "@editorjs/code";
import Quote from "@editorjs/quote";
import ImageTool from "@editorjs/image";
import EditorjsList from '@editorjs/list';
import MultiBlockSelection from 'editorjs-multiblock-selection-plugin';
import {DescriptionBlockDto} from "@repo/shared";
import {convertDtoToEditorJs, convertEditorJsToDto} from "@frontend/utils/editorUtils";
import {createTempId} from "@frontend/utils/fileUtils";
import {BgColorTool, TextBlockTool, TextColorTool, YouTubeTool } from "../tools";


interface EditorProps {
    value?: DescriptionBlockDto[];
    onChange: (data: DescriptionBlockDto[]) => void;
}


export const Editor: React.FC<EditorProps> = ({ value, onChange }) => {
    const ref = useRef<EditorJS | null>(null);
    const editorId = useMemo(() => `editorjs-${Math.random().toString(36).substr(2, 9)}`, []);
    const multiBlockSelectionRef = useRef<any>(null); // Референс для плагина выделения
    useEffect(() => {

        if (ref.current) return;

        const timeout = setTimeout(() => {
            const holder = document.getElementById(editorId);
            if (!holder) return;

            const editorInstance = new EditorJS({
                holder: editorId,
                autofocus: false,
                data: Array.isArray(value) && value?.length > 0 ? convertDtoToEditorJs(value) : undefined,
                onChange: async () => {
                    if (!ref.current) return;

                    const editorData: OutputData = await ref.current.save();
                    console.log("editorData: ", editorData);
                    localStorage.setItem('editorData', JSON.stringify(editorData));
                    const dto = convertEditorJsToDto(editorData);
                    console.log("dto: ", dto);
                    onChange(dto);

                },

                tools: {
                    paragraph: {
                        class: Paragraph as any,
                        inlineToolbar: ["bold", "italic", "link"]
                    },
                    textWithStyles: {
                        class: TextBlockTool as any,
                        inlineToolbar: ["bold", "italic", "link", "TextColorTool", "BgColorTool"]
                    },
                    header: {
                        class: Header as any,
                        inlineToolbar: true
                    },
                    image: {
                        class: ImageTool,
                        inlineToolbar: false,
                        config: {
                            uploader: {
                                uploadByFile: async (file: File) => {
                                    try {
                                        const blobUrl = URL.createObjectURL(file);

                                        const image = new Image();
                                        const mimeType =  file.type || "image/png";
                                        const loadPromise = new Promise<void>((resolve, reject) => {
                                            image.onload = () => resolve();
                                            image.onerror = () => reject(new Error("Image load failed"));
                                            image.src = blobUrl;
                                        });

                                        await loadPromise;

                                        const res = {
                                            success: 1,
                                            file: {
                                                id: createTempId(),
                                                fileObject: file,
                                                url: blobUrl,
                                                name: file.name,
                                                size: file.size,
                                                type: mimeType,
                                                isNew: true
                                            },
                                        }
                                        console.log("Res: ", res);
                                        return res;
                                    } catch (error) {
                                        console.error("[ImageTool uploader] Ошибка при загрузке локального изображения:", error);
                                        return { success: 0 };
                                    }
                                },
                            }
                        }
                    },
                    list: {
                        class: EditorjsList,
                        inlineToolbar: true,
                    },
                    table: {
                        class: Index as any,
                        inlineToolbar: false
                    },
                    code: {
                        class: CodeTool,
                        inlineToolbar: true
                    },
                    quote: {
                        class: Quote,
                        inlineToolbar: true
                    },
                    youtube: {
                        class: YouTubeTool,
                        inlineToolbar: true
                    },
                    TextColorTool: TextColorTool,
                    BgColorTool: BgColorTool
                },
                defaultBlock: "textWithStyles"
            });

            ref.current = editorInstance;

            const blockSelectionPlugin = new (MultiBlockSelection as any)({
                editor: editorInstance,
                version: EditorJS.version
                // version: EditorJS.version // Это опционально, можно не передавать, но лучше указать
            });

            multiBlockSelectionRef.current = blockSelectionPlugin;

            // 2. Дожидаемся готовности редактора и активируем плагин
            editorInstance.isReady.then(() => {
                blockSelectionPlugin.listen(); // Активируем прослушивание событий
            });
        }, 0);

        return () => {
            clearTimeout(timeout);
            ref.current?.destroy?.();
            ref.current = null;
            multiBlockSelectionRef.current = null;
        };
    }, []);

    return (
        <div className={styles.editorContainer}>
            <div id={editorId} className={styles.editor}/>
        </div>
    );
};