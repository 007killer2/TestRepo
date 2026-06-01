import styles from "./VKIcon.module.scss";

type Props = {
    width?: string;
    height?: string;
    className?: string;
}

export const VKIcon = ({width = '24', height='24', className = "" }: Props) => {
    return (
        <svg className={`${styles.vkIcon} ${className}`} xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24" fill="currentColor">
            <path
                d="M12.65 19c-6.78 0-10.37-4.62-10.53-12h3.36c.11 5.35 2.45 7.62 4.29 8.07V7h3.19v4.62c1.83-.2 3.75-2.34 4.4-4.62h3.19c-.5 2.83-2.58 5-4.08 5.92 1.5.7 3.86 2.38 4.76 6.08h-3.44c-.63-2.08-2.25-3.75-4.39-3.97V19Z"/>
        </svg>

    );
};