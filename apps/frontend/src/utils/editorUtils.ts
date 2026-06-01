import {
    ChecklistBlockDto, CodeBlockDto,
    DescriptionBlockDto, GenericListItemDto, HeaderBlockDto, HTMLBlockDto,
    ImageBlockDto, ListBlockDto, QuoteBlockDto, TableBlockDto, TextBlockDto, TextFragment, YouTubeBlockDto
} from "@repo/shared";
import {EnumDescriptionType} from "@repo/shared";
import type {OutputData} from "@editorjs/editorjs";
import {BACKEND_URL} from "@frontend/utils/constants";
import {isEmpty} from "@frontend/utils/utils";
import {parseHtmlToFragments} from "@frontend/editor/tools/TextBlockTool";
import {createTempId} from "@frontend/utils/fileUtils";



export function normalizeFileUrl(url: string): string {
    return url.startsWith("blob:")
        ? url
        : url.replace(BACKEND_URL, "");
}

export function convertEditorJsToDto(editorData: any): DescriptionBlockDto[] {
    if (!editorData || !Array.isArray(editorData.blocks)) return [];

    const out: DescriptionBlockDto[] = [];

    for (const block of editorData.blocks) {
        if (isEmpty(block.data)) {
            continue;
        }

        switch (block.type) {
            case "textWithStyles": {
                if (Array.isArray(block.data)) {
                    out.push({
                        type: EnumDescriptionType.TEXT,
                        data: block.data as TextFragment[],
                    } as TextBlockDto);
                }
                break;
            }

            case "paragraph": {
                const html = block.data?.text ?? "";
                out.push({
                    type: EnumDescriptionType.TEXT,
                    data: parseHtmlToFragments(html),
                } as TextBlockDto);
                break;
            }

            case "header": {
                out.push({
                    type: EnumDescriptionType.HEADER,
                    data: {
                        text: block.data?.text ?? "",
                        level: block.data?.level as HeaderBlockDto["data"]["level"],
                    },
                } as HeaderBlockDto);
                break;
            }

            case "image": {
                console.log("block: ", block);
                const uploadedFile = block.data?.file;
                if (uploadedFile) {
                    console.log("uploadedFile: ", uploadedFile);
                    out.push({
                        type: EnumDescriptionType.IMAGE,
                        data: {
                            file: {
                                id: uploadedFile.id ?? createTempId(),
                                url: normalizeFileUrl(uploadedFile.srcFile ?? uploadedFile.url),
                                name: uploadedFile.name ?? "",
                                size: uploadedFile.size,
                                type: uploadedFile.type,
                                isNew: uploadedFile.isNew ?? uploadedFile.srcFile instanceof File,
                                fileObject: uploadedFile.fileObject
                            },
                            alt: block.data?.caption ?? "",
                            title: block.data?.caption ?? "",
                        },
                    } as ImageBlockDto);
                }
                break;
            }
            case "customImage": {
                const uploadedFile= block.data;
                console.log("uploadedFile: ", uploadedFile);

                break;
            }
            //parseCheckListItems
            case "list": {
                if (block.data.style === "checklist") {
                    console.log("Block: ", block);
                    // out.push({
                    //     type: EnumDescriptionType.CHECKLIST,
                    //     data: {
                    //         meta: {},
                    //         items: parseEditorJsListItems(block.data.items ?? [], true),
                    //     },
                    // } as GenericListBlockDto);
                    const checklistBlock: ChecklistBlockDto = {
                        type: EnumDescriptionType.CHECKLIST,
                        data: {
                            items: parseEditorJsListItems(block.data.items ?? [], true),
                        },
                    };
                    out.push(checklistBlock);
                } else {
                    // out.push({
                    //     type: EnumDescriptionType.LIST,
                    //     data: {
                    //         ordered: block.data.style === "ordered",
                    //         items: parseEditorJsListItems(block.data.items ?? []),
                    //     },
                    // } as ListBlockDto);
                    const listBlock: ListBlockDto = {
                        type: EnumDescriptionType.LIST,
                        data: {
                            ordered: block.data.style === "ordered",
                            items: parseEditorJsListItems(block.data.items ?? []),
                        },
                    };
                    out.push(listBlock);
                }
                break;
            }

            case "table": {
                const { withHeadings, content } = block.data;

                out.push({
                    type: EnumDescriptionType.TABLE,
                    data: {
                        headers: withHeadings && content.length > 0 ? content[0] : undefined,
                        rows: withHeadings ? content.slice(1) : content,  // <-- тут фикс
                    },
                } as TableBlockDto);
                break;
            }

            case "code": {
                out.push({
                    type: EnumDescriptionType.CODE,
                    data: {
                        language: block.data?.lang ?? undefined,
                        code: block.data?.code ?? "",
                    },
                } as CodeBlockDto);
                break;
            }

            case "quote": {
                out.push({
                    type: EnumDescriptionType.QUOTE,
                    data: {
                        text: block.data?.text ?? "",
                        author: block.data?.caption ?? undefined,
                    },
                } as QuoteBlockDto);
                break;
            }

            case "youtube": {
                out.push({
                    type: EnumDescriptionType.YOUTUBE,
                    data: {
                        videoId: block.data?.videoId ?? "",
                    },
                } as YouTubeBlockDto);
                break;
            }

            case "html": {
                out.push({
                    type: EnumDescriptionType.HTML,
                    data: block.data?.html ?? "",
                } as HTMLBlockDto);
                break;
            }
            default: {
                out.push({
                    type: EnumDescriptionType.HTML,
                    data: JSON.stringify(block.data),
                } as HTMLBlockDto);
            }
        }
    }

    return out;
}


// function toEditorJsItems(items: ListItemDto[]): any[] {
//     return (items ?? []).map((item) => ({
//         content: item.content ?? "",
//         items: Array.isArray(item.items) ? toEditorJsItems(item.items) : [], // всегда []
//     }));
// }

// function toEditorJsCheckListItems(items: CheckListItemDto[]): any[] {
//     return (items ?? []).map((item) => ({
//         content: item.content ?? "",
//         checked: item.meta?.checked ?? false,
//         items: Array.isArray(item.items) ? toEditorJsCheckListItems(item.items) : [], // вложенные элементы
//     }));
// }


function toEditorJsListItems(items: GenericListItemDto[], isChecklist = false): any[] {
    const list = (items ?? []).map((item) => {
        console.log("toEditorJsListItems.Item: ", item.meta?.checked);
        return {
            content: item.content ?? "",
            // checked: Boolean(item.meta?.checked) ?? false,
            meta: isChecklist && typeof item.meta?.checked === "boolean" ? { checked: item.meta.checked } : undefined,
            items: Array.isArray(item.items) ? toEditorJsListItems(item.items, isChecklist) : [],
        }
    });
    console.log("list: ", list);
    return list;
}


function parseEditorJsListItems<T extends GenericListItemDto>(
    items: any[],
    isChecklist = false
): T[] {
    return (items ?? []).map((item) => {
        const result: any = {
            content: String(item.content ?? item.text ?? ""),
            items: Array.isArray(item.items)
                ? parseEditorJsListItems<T>(item.items, isChecklist)
                : undefined,
        };

        if (isChecklist) {
            // Для чеклиста ГАРАНТИРУЕМ наличие meta.checked
            result.meta = {
                checked: Boolean(item.meta?.checked ?? item.checked ?? false)
            };
        }

        return result as T;
    });
}

function dataFragmentsToEditorJsHtml(fragments: TextFragment[]) {
    const t = fragments.map(frag => {
        let text = frag.text.replace(/\n/g, "<br/>"); // переносы
        if (frag.styles) {
            if (frag.styles.bold) text = `<b>${text}</b>`;
            if (frag.styles.italic) text = `<i>${text}</i>`;
            if (frag.styles.underline) text = `<u>${text}</u>`;
            const style: string[] = [];
            if (frag.styles.color) style.push(`color:${frag.styles.color}`);
            if (frag.styles.backgroundColor) style.push(`background-color:${frag.styles.backgroundColor}`);
            if (style.length) text = `<span style="${style.join(";")}">${text}</span>`;
        }
        return text;
    });

    console.log("t: ", t);
    return fragments;
}

export function convertDtoToEditorJs(blocks: DescriptionBlockDto[]): OutputData {
    console.log("Blocks: ", blocks);
    const eb: any[] = blocks.map((b, idx) => {
        switch (b.type) {
            case EnumDescriptionType.TEXT:
                // ваш custom tool называется "textWithStyles"
                return {
                    id: `b-${idx}`,
                    type: "textWithStyles",
                    data: Array.isArray(b.data) ? dataFragmentsToEditorJsHtml(b.data) : []
                };

            case EnumDescriptionType.LIST:
                return {
                    id: `b-${idx}`,
                    type: "list",
                    data: {
                        style: b.data.ordered ? "ordered" : "unordered",
                        items: toEditorJsListItems(b.data.items ?? []),
                    },
                };

            case EnumDescriptionType.CHECKLIST:
                return {
                    id: `b-${idx}`,
                    type: "list",
                    data: {
                        style: "checklist",
                        items: toEditorJsListItems(b.data.items ?? [], true),
                    },
                };

            case EnumDescriptionType.HEADER:
                return {
                    id: `b-${idx}`,
                    type: "header",
                    data: {
                        text: b.data.text ?? "",
                        level: Number(b.data.level ?? 1)
                    }
                };

            case EnumDescriptionType.IMAGE:
                if (!b.data.file) return { id: `b-${idx}`, type: "paragraph", data: { text: "" } };
                const srcFile = b.data.file?.url;
                const isNew = b.data.file?.isNew ?? false;

                const url = typeof srcFile === "string" ? `${BACKEND_URL}${srcFile}` : b.data.file?.url;
                const stableId = b.data.file?.id || `image-${b.data.file?.name}-${b.data.file?.size}`;
                return {
                    id: b.data.file?.id ?? `b-${idx}`,
                    type: "image",
                    data: {
                        file: {
                            id: stableId,//b.data.file?.id ?? `b-${idx}`,
                            url: url,
                            name: b.data.file?.name ?? "",
                            size: b.data.file?.size,
                            type: b.data.file?.type,
                            isNew,
                        },
                        caption: b.data?.title ?? b.data?.alt ?? "",
                        withBorder: false,
                        withBackground: false,
                        stretched: false
                    }
                };
            case EnumDescriptionType.CODE:
                return {
                    id: `b-${idx}`,
                    type: "code",
                    data: {
                        code: b.data.code ?? "",
                        lang: (b.data.language ?? "") as string
                    }
                };

            case EnumDescriptionType.TABLE:
                const headers = Array.isArray(b.data.headers) ? b.data.headers : null;
                const rows = Array.isArray(b.data.rows) ? b.data.rows : [];

                return {
                    id: `b-${idx}`,
                    type: "table",
                    data: {
                        withHeadings: Boolean(headers && headers.length > 0),
                        content: headers ? [headers, ...rows] : rows
                    }
                };

            case EnumDescriptionType.QUOTE:
                return {
                    id: `b-${idx}`,
                    type: "quote",
                    data: {
                        text: b.data.text ?? "",
                        caption: b.data.author ?? ""
                    }
                };

            case EnumDescriptionType.YOUTUBE:
                return {
                    id: `b-${idx}`,
                    type: "youtube",
                    data: { videoId: b.data.videoId ?? "" }
                };

            case EnumDescriptionType.HTML:
                return {
                    id: `b-${idx}`,
                    type: "html",
                    data: { html: String(b.data ?? "") }
                };

            default:
                return {
                    id: `b-${idx}`,
                    type: "paragraph",
                    // data: { text: String(JSON.stringify(b.data ?? "")) }
                    data: { text: "" }
                };
        }
    });

    console.log("eb: ", eb);
    return {
        time: Date.now(),
        version: "2.31.0",
        blocks: eb
    };
}