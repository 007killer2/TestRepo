type HomeIconProps = {
    width?: number;//24px;
    height?: number;//24px;
    className?: string;
}

export const HomeIcon = ({className = "", width = 24, height = 24}: HomeIconProps) => {
    return (
        // <svg className={className} xmlns="http://www.w3.org/2000/svg"
        //      width={width} height={height}
        //      viewBox="0 0 44 48"
        //      fill="none" stroke="currentColor"
        //      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        //     <path d="M3 9.5 12 3l9 6.5V21a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5H10v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/>
        // </svg>
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width={width}
            height={height}
            viewBox="0 0 24 24" // приводим viewBox к стандартному квадрату
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            preserveAspectRatio="xMidYMid meet"
        >
            {/* Path масштабирован и центрирован внутри viewBox */}
            <path d="M3 10 L12 3 L21 10 V21 H16 V14 H8 V21 H3 V10 Z"/>
        </svg>

    );
};