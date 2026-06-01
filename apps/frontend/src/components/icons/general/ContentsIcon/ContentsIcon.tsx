type ContentsIconProps = {
    width?: number;//24px;
    height?: number;//24px;
    className?: string;
}

export const ContentsIcon = ({className = "", width = 24, height = 24}: ContentsIconProps) => {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width={width}
            height={height}
            viewBox="2 2 20 21"  // вручную рассчитанный bounding box
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            preserveAspectRatio="xMidYMid meet"
        >
            <path d="m12 2 10 6-10 6L2 8l10-6z"/>
            <path d="m2 17 10 6 10-6"/>
            <path d="m2 12 10 6 10-6"/>
        </svg>

    );
};