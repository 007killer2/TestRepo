import styles from "./YoutubeIcon.module.scss";
type YoutubeIconProps = {}

export const YoutubeIcon = ({}: YoutubeIconProps) => {
    return (
        <svg className={styles.yuoutubeIcon} xmlns="http://www.w3.org/2000/svg" width={"40"} height={"40"} viewBox="0 0 24 24" fill="currentColor">
            <path
                d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6a3 3 0 0 0-2.1 2.1A25 25 0 0 0 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1C4.5 20.5 12 20.5 12 20.5s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.75 15.5v-7l6.5 3.5Z"/>
        </svg>

    );
};