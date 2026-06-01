import type {InlineTool, InlineToolConstructorOptions} from "@editorjs/editorjs";

export class TextColorTool implements InlineTool {
    static get isInline() {
        return true;
    }

    static get title() {
        return "Text Color";
    }

    //@ts-ignore
    private api: InlineToolConstructorOptions["api"];
    private readonly button: HTMLButtonElement;
    private popup?: HTMLDivElement;
    private savedRange!: Range;

    constructor({api}: InlineToolConstructorOptions) {
        this.api = api;
        this.button = document.createElement("button");
        this.button.type = "button";
        this.button.className = "ce-inline-tool";
        this.button.innerHTML = "🎨";
    }

    render() {
        return this.button;
    }

    surround(range: Range) {
        this.savedRange = range.cloneRange();
        this.showPopup();
    }

    checkState() {
        return false;
    }

    private showPopup() {
        if (this.popup) this.popup.remove();

        this.popup = document.createElement("div");
        Object.assign(this.popup.style, {
            position: "absolute",
            zIndex: "9999",
            background: "#222",
            padding: "6px",
            borderRadius: "6px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            gap: "6px",
        });

        const input = document.createElement("input");
        input.type = "color";
        input.value = "#ff0000"; // начальный цвет

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Apply";

        this.popup.appendChild(input);
        this.popup.appendChild(button);
        document.body.appendChild(this.popup);

        // позиционирование над тулбаром
        try {
            const rect = this.savedRange.getBoundingClientRect();
            const toolbar = document.querySelector(".ce-inline-toolbar") as HTMLElement;
            const top = (toolbar?.getBoundingClientRect().bottom ?? rect.bottom) + window.scrollY + 4;
            let left = rect.left + window.scrollX;
            const popupWidth = 120;
            if (left + popupWidth > window.innerWidth - 10) left = window.innerWidth - popupWidth - 10;
            this.popup.style.top = `${top}px`;
            this.popup.style.left = `${left}px`;
        } catch {
            this.popup.style.top = "50%";
            this.popup.style.left = "50%";
        }

        const applyColor = () => {
            const sel = window.getSelection();
            if (!sel) return;
            sel.removeAllRanges();
            sel.addRange(this.savedRange);

            const span = document.createElement("span");
            span.style.color = input.value;
            span.dataset.color = input.value;
            const extracted = this.savedRange.extractContents();
            span.appendChild(extracted);
            this.savedRange.insertNode(span);



            this.removePopup();
        };

        button.addEventListener("click", applyColor);

        // Подтверждение по Enter
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") applyColor();
        });

        // Закрытие по клику вне
        const onClickOutside = (e: MouseEvent) => {
            if (!this.popup?.contains(e.target as Node)) this.removePopup();
        };
        setTimeout(() => document.addEventListener("click", onClickOutside));
    }


    private removePopup() {
        if (!this.popup) return;
        this.popup.remove();
        this.popup = undefined;
    }
}