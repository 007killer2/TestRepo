declare module '@editorjs/checklist' {
    import { BlockTool, BlockToolConstructorOptions } from '@editorjs/editorjs';

    export interface ChecklistItem {
        text: string;
        checked: boolean;
    }

    export interface ChecklistData {
        items: ChecklistItem[];
    }

    export default class Checklist implements BlockTool {
        constructor(config: BlockToolConstructorOptions<ChecklistData>);
        render(): HTMLElement;
        save(block: HTMLElement): ChecklistData;
        validate?(savedData: ChecklistData): boolean;
    }
}
