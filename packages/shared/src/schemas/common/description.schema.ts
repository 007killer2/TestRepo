import {z} from "zod";
import {EnumDescriptionType} from "../../enums/common.enum";
import {UploadFileSchema} from "./file.schema";

const ColorSchema = z.string().refine((val) => {
    // HEX: #abc или #ffffff
    const hexRegex = /^#([A-Fa-f0-9]{3}){1,2}$/;
    // RGB/RGBA: rgb(255, 0, 0) или rgba(255, 0, 0, 0.5)
    const rgbRegex = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d+(?:\.\d+)?))?\)$/;

    return hexRegex.test(val) || rgbRegex.test(val);
}, {
    message: "Неверный формат цвета. Используйте HEX (#ffffff) или RGB (rgb(0,0,0))"
});
// --- TEXT ---
export const TextFragmentSchema = z.object({
    text: z.string(),
    styles: z.object({
        color: ColorSchema.optional(),
        backgroundColor: ColorSchema.optional(),
        bold: z.boolean().optional(),
        italic: z.boolean().optional(),
        underline: z.boolean().optional()
    }).optional()
});

export const TextBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.TEXT),
    data: z.array(TextFragmentSchema)
});

// --- MEDIA ---
// export const UploadedFileSchema = z.object({
//     id: z.string(),
//     url: z.union([z.string(), z.any()]),
//     name: z.string(),
//     size: z.number().optional(),
//     type: z.string().optional(),
//     isNew: z.boolean()
// });

export const ImageBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.IMAGE),
    data: z.object({
        file: UploadFileSchema,
        alt: z.string().optional(),
        title: z.string().optional(),
    }),
});

export const YouTubeBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.YOUTUBE),
    data: z.object({
        videoId: z.string()
    })
});


export type GenericListItemDto = {
    content: string;
    meta?: { checked?: boolean };
    items?: GenericListItemDto[];
};

export const GenericListItemSchema: z.ZodType<GenericListItemDto> = z.lazy(() =>
    z.object({
        content: z.string(),
        meta: z.object({
            checked: z.boolean().optional(),
        }).optional(),
        items: z.array(z.lazy(() => GenericListItemSchema)).optional(),
    })
);

export const GenericListBlockSchema = z.object({
    type: z.union([
        z.literal(EnumDescriptionType.LIST),
        z.literal(EnumDescriptionType.CHECKLIST)
    ]),
    data: z.object({
        ordered: z.boolean().optional(),
        items: z.array(GenericListItemSchema),
    }),
});

export type GenericListBlockDto = z.infer<typeof GenericListBlockSchema>;

export const ListBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.LIST),
    data: z.object({
        ordered: z.boolean(),
        items: z.array(GenericListItemSchema),
    }),
});

export const ChecklistBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.CHECKLIST),
    data: z.object({
        items: z.array(GenericListItemSchema),
    }),
});

// --- OTHER BLOCKS ---
export const HeaderBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.HEADER),
    data: z.object({
        text: z.string(),
        level: z.union([
            z.literal(1),
            z.literal(2),
            z.literal(3),
            z.literal(4),
            z.literal(5),
            z.literal(6)
        ])
        // level: z.coerce.number().pipe(z.number().min(1).max(6))
    })
});

export const TableBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.TABLE),
    data: z.object({
        headers: z.array(z.string()).optional(),
        rows: z.array(z.array(z.string()))
    })
});

export const CodeBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.CODE),
    data: z.object({
        language: z.string().optional().catch("javascript"),
        code: z.string()
    })
});

export const QuoteBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.QUOTE),
    data: z.object({
        text: z.string(),
        author: z.string().optional()
    })
});

export const HtmlBlockSchema = z.object({
    type: z.literal(EnumDescriptionType.HTML),
    data: z.string()
});

// export const DescriptionBlockSchema = z.discriminatedUnion('type', [
//     TextBlockSchema,
//     ImageBlockSchema,
//     HeaderBlockSchema,
//     YouTubeBlockSchema,
//     ListBlockSchema,      // Вместо Generic
//     ChecklistBlockSchema, // Вместо Generic
//     TableBlockSchema,
//     CodeBlockSchema,
//     QuoteBlockSchema,
//     HtmlBlockSchema
// ]);

export const DescriptionBlockSchema = z.union([
    TextBlockSchema,
    ImageBlockSchema,
    HeaderBlockSchema,
    YouTubeBlockSchema,
    ListBlockSchema,
    ChecklistBlockSchema,
    TableBlockSchema,
    CodeBlockSchema,
    QuoteBlockSchema,
    HtmlBlockSchema
]);

export type DescriptionBlockDto = z.infer<typeof DescriptionBlockSchema>;

export const DescriptionBlocksArraySchema = z.array(DescriptionBlockSchema);