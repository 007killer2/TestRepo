// import styles from "./LinkOutIcon.module.scss";

type LinkOutIconProps = {
    width?: string;
    height?: string;
}

export const LinkOutIcon = ({width = "12", height = "12"}: LinkOutIconProps) => {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox="0 0 24 24"><title>Link-out SVG
            Icon</title>
            <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M13.5 10.5L21 3m-5 0h5v5m0 6v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"></path>
        </svg>
    );
};