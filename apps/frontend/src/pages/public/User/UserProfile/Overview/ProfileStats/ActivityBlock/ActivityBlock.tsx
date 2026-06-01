import styles from "./ActivityBlock.module.scss";

const ACTIVITY = [
    { icon:'↑', bg:'var(--green-dim)',  cl:'var(--green)',  text:'<b>vexcraft</b> published Dark Souls Combat', time:'2h ago' },
    { icon:'✎', bg:'var(--accent-dim)', cl:'var(--accent)', text:'Admin updated HD Texture Pack metadata', time:'5h ago' },
    { icon:'◎', bg:'var(--amber-dim)',  cl:'var(--amber)',  text:'Physics Overhaul moved to <b>review</b>', time:'1d ago' },
    { icon:'×', bg:'var(--red-dim)',    cl:'var(--red)',    text:'Removed <b>Broken World Mod</b> (TOS)', time:'2d ago' },
    { icon:'↑', bg:'var(--green-dim)',  cl:'var(--green)',  text:'<b>i18ndev</b> published Locale Switcher', time:'4d ago' },
]//mock

type ActivityTextPart =
    | { type: "text"; value: string }
    | { type: "bold"; value: string };

export type ActivityItem = {
    icon: string;
    iconStyle: {
        bg: string;
        color: string;
    };
    text: ActivityTextPart[];
    time: string;
};

type ActivityBlockProps = {
    title: string;
    activityList: ActivityItem[];
}



export const ActivityBlock = ({title, activityList}: ActivityBlockProps) => {
    return (
        <div className={styles.card}>
            <div className={styles.card_header}>
                <div className={styles.card_title}>{title}</div>
            </div>

            <div id="activityList" className={styles.activity_list}>
                {activityList?.length ? (
                    activityList.map((activity, index) => (
                        <div key={index} className={styles.act_item}>
                            <div
                                className={styles.act_icon}
                                style={{
                                    background: activity.iconStyle.bg,
                                    color: activity.iconStyle.color,
                                }}
                            >
                                {activity.icon}
                            </div>

                            <div className={styles.act_body}>
                                <div className={styles.act_text}>
                                    {activity.text.map((part, i) =>
                                        part.type === "bold" ? (
                                            <b key={i}>{part.value}</b>
                                        ) : (
                                            <span key={i}>{part.value}</span>
                                        )
                                    )}
                                </div>

                                <div className={styles.act_time}>
                                    {activity.time}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <h1>WIP</h1>
                )}
            </div>
        </div>
    );
};