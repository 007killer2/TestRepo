import type {TextFragment} from "@repo/shared";

export class TextBlockTool {
    static get toolbox() {
        return {
            title: "Styled Text",
            icon: "<svg viewBox='0 0 24 24' width='18' height='18'><text x='3' y='18' font-size='14'>T</text></svg>",
        };
    }

    // options: { data, readOnly, api, config }
    private readonly data: TextFragment[] = [];
    private readonly wrapper: HTMLDivElement;
    private readonly readOnly: boolean = false;

    constructor({ data, readOnly }: any) {
        this.readOnly = !!readOnly;

        if (Array.isArray(data)) {
            this.data = data;
        } else if (data && Array.isArray(data.data)) {
            this.data = data.data;
        } else {
            this.data = [];
        }

        this.wrapper = document.createElement("div");
        //this.wrapper.className = "ce-text-block cdx-block";
        this.wrapper.classList.add('cdx-block', 'ce-paragraph');//ce-paragraph cdx-block
        this.wrapper.contentEditable = this.readOnly ? "false" : "true";

        if (this.data.length) {
            this.wrapper.innerHTML = ""; // очистка
            this.data.forEach(frag => {
                if (frag.text === "\n") {
                    this.wrapper.appendChild(document.createElement("br"));
                } else {
                    const span = document.createElement("span");
                    span.textContent = frag.text.replace(/\u00A0/g, " "); // пробелы
                    if (frag.styles?.bold) span.style.fontWeight = "bold";
                    if (frag.styles?.italic) span.style.fontStyle = "italic";
                    if (frag.styles?.underline) span.style.textDecoration = "underline";
                    if (frag.styles?.color) span.style.color = frag.styles.color;
                    if (frag.styles?.backgroundColor) span.style.backgroundColor = frag.styles.backgroundColor;
                    this.wrapper.appendChild(span);
                }
            });
        }
    }

    render() {
        return this.wrapper;
    }

    save(blockElement: HTMLElement) {
        const html = blockElement.innerHTML;
        const fragments = parseHtmlToFragments(html);
        return fragments;
    }

    validate(savedData: any) {
        // const arr = Array.isArray(savedData) ? savedData : (savedData?.data ?? []);
        // if (!Array.isArray(arr)) return false;
        // const joined = arr.map((f: any) => f.text || "").join("").trim();
        // return joined.length > 0;

        const arr = Array.isArray(savedData) ? savedData : (savedData?.data ?? []);
        return Array.isArray(arr);
    }
}


// function escapeHtml(s: string) {
//     return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// }

// function fragmentToHtml(f: TextFragment) {
//     // если нет стилей — просто текст (escaped)
//     if (!f.styles || Object.keys(f.styles).length === 0) {
//         return escapeHtml(f.text);
//     }
//
//     const el = document.createElement("span");
//     if (f.styles.color) {
//         el.style.color = f.styles.color;
//         el.dataset.color = f.styles.color;
//     }
//     if (f.styles.backgroundColor) {
//         el.style.backgroundColor = f.styles.backgroundColor;
//         el.dataset.bgcolor = f.styles.backgroundColor;
//     }
//     if (f.styles.bold) {
//         const b = document.createElement("b");
//         b.appendChild(document.createTextNode(f.text));
//         // wrap b in span if color/bg present
//         if (f.styles.color || f.styles.backgroundColor) {
//             el.appendChild(b);
//             return el.outerHTML;
//         }
//         return b.outerHTML;
//     }
//
//     el.textContent = f.text;
//     return el.outerHTML;
// }

// function fragmentsToHtml(frags: TextFragment[]) {
//     return frags.map(fragmentToHtml).join("");
// }

export function parseHtmlToFragments(html: string): TextFragment[] {
    const container = document.createElement("div");
    container.innerHTML = html ?? "";

    const fragments: TextFragment[] = [];

    function walk(node: ChildNode, parentStyles: TextFragment["styles"] = {}) {
        if (node.nodeType === Node.TEXT_NODE) {
            const txt = node.textContent ?? "";
            if (txt.length > 0) {
                fragments.push({
                    text: txt,
                    styles: Object.keys(parentStyles || {}).length ? { ...parentStyles } : undefined,
                });
            }
            return;
        }

        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const el = node as HTMLElement;
        const cur: TextFragment["styles"] = { ...(parentStyles ? { ...parentStyles } : {}) };

        if (el.dataset.color) cur.color = el.dataset.color;
        else if (el.style.color) cur.color = el.style.color;

        if (el.dataset.bgcolor) cur.backgroundColor = el.dataset.bgcolor;
        else if (el.style.backgroundColor) cur.backgroundColor = el.style.backgroundColor;

        const tag = el.tagName.toUpperCase();

        if (tag === "B" || tag === "STRONG") cur.bold = true;
        if (tag === "I" || tag === "EM") cur.italic = true;
        if (tag === "U") cur.underline = true;

        if (tag === "BR") {
            fragments.push({ text: "\n" });
        } else {
            el.childNodes.forEach((child) => walk(child, cur));
            // для блочных тегов добавляем перенос после их содержимого
            if (["DIV", "P"].includes(tag)) {
                fragments.push({ text: "\n" });
            }
        }
    }

    container.childNodes.forEach((child) => walk(child, {}));
    return fragments;
}