import type {ImageBlockDto} from "@repo/shared";
import {BACKEND_URL} from "@frontend/utils/constants";

type ImageComponentProps = {
    data: ImageBlockDto["data"],
    className?: string
}

export const normalizeUrl = (url: string): string => {
    return url.startsWith("blob") ? url : BACKEND_URL + url;
}

export const ImageComponent = ({data, className}: ImageComponentProps) => {
    return (
        <img className={className} src={normalizeUrl(data.file.url)} alt={data.alt || ""} title={data.title}/>
    );
};