//import styles from "./PlusIcon.module.scss";

type PlusIconProps = {
    width?: string;
    height?: string;
}

export const PlusIcon = ({width = "12", height = "12"}: PlusIconProps) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 24 24"
            role="img"

            xmlns="http://www.w3.org/2000/svg"
        >

            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"
                    strokeLinejoin="round"/>
            <path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"
                  strokeLinejoin="round"/>
        </svg>
    );
};