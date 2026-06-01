import type {YouTubeBlockDto} from "@repo/shared";

type YouTubeComponentProps = {
    data: YouTubeBlockDto["data"],
    className?: string
}

export const YouTubeComponent = ({data, className}: YouTubeComponentProps) => {
    return (
        <iframe
            className={className}
            width="560"
            height="315"
            src={`https://www.youtube.com/embed/${data.videoId}`}
            title="YouTube video"
            allowFullScreen
        />
    );
};