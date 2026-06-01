import {Document, Types} from "mongoose";
import {EnumCurrency, EnumDescriptionType} from "@repo/shared";
import {DescriptionBlockDto} from "@repo/shared";



export interface IDescriptionBlock {
    _id: Types.ObjectId;
    type: EnumDescriptionType;
    data: DescriptionBlockDto['data'];//TextBlockDto | ImageBlockDto | YouTubeBlockDto | HeaderBlockDto | ListBlockDto | TableBlockDto | CodeBlockDto | QuoteBlockDto | HTMLBlockDto;
}

export interface IPrice {
    currency: 'USD';
    amount: number;
}

export interface IModDependency {
    modId: string;
    modName: string;
    isRequired: boolean;
     reason?: string;
}

// export interface IMod {
//     modId: string;
//     modName: string;
//     desc: DescriptionBlockDto[];
//     versions: string[];
//     images: Types.ObjectId[];
//     dependencies: IModDependency[];
//     price: IPrice[];
//     authors: Types.ObjectId[];
//     contents: Types.ObjectId[];
// }
//
// export interface IModDoc extends IMod, Document {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }
//
//
// export interface IModPopulatedDoc extends Omit<IModDoc, 'authors' | 'contents'> {
//     authors: IAuthorDoc[];
//     contents: IContentDoc[];
// }
//TMod = Types.ObjectId | IModDoc
// export interface IModBase<TAuthor = Types.ObjectId | IUserDoc, TContent = Types.ObjectId | IContentDoc> {
//     modId: string;
//     modName: string;
//     desc: DescriptionBlockDto[];
//     versions: string[];
//     images: string[];
//     dependencies: Dependency[];
//     price: number;
//     authors: TAuthor[];
//     contents: TContent[];
// }
//
// export interface IModDoc extends IModBase<Types.ObjectId, Types.ObjectId>, Document {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }


// Теперь бэкенд знает, что в базе это ObjectId
// export interface IModDoc extends Omit<IModBase<Types.ObjectId, Types.ObjectId>, 'id' | 'createdAt' | 'updatedAt'>, Document {
//     _id: Types.ObjectId;
//     createdAt: Date; // В БД это Date, а не string
//     updatedAt: Date;
// }

// export interface IModDoc extends IMod<Types.ObjectId, Types.ObjectId>, Document {
//     _id: Types.ObjectId;
//     createdAt: Date;
//     updatedAt: Date;
// }

// export interface IModDoc extends ModDto, Document {}

type ModData = Omit<FullModDto, 'id' | 'createdAt' | 'updatedAt'>;

export type IModDoc = ModData & Document & {
    _id: Types.ObjectId;
    createdAt: Date;      // В БД это Date, а не string
    updatedAt: Date;
};

