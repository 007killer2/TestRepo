import styles from "./AttentionWidget.module.scss";
import {Badge} from "@frontend/components/badges";

export const AttentionWidget = () => {
    return (
        <div className={styles.card}>
            <div className={styles.cardHead}>
                <div className={styles.cardTitle}>Needs attention</div>
                {/*<span className="badge b-d">23</span>*/}
                <Badge label={"23"} variant={"other"} />
            </div>
            <div>
                <div className={styles.attention_item}>
                    <div className={styles.attention_dot}></div>
                    <div className={styles.attention_meta}>
                        <div className={styles.attention_name} >Physics Overhaul</div>
                        <div className={styles.attention_sub}>pending review · mod</div>
                    </div>
                    {/*<span className="badge b-w">review</span>*/}
                    <Badge label={"review"} variant={"other"} />
                </div>
                <div className={styles.attention_item}>
                    <div className={styles.attention_dot}></div>
                    <div className={styles.attention_meta}>
                        <div className={styles.attention_name} >Bad Terrain Pack</div>
                        <div className={styles.attention_sub}>TOS violation report</div>
                    </div>
                    {/*<span className="badge b-d">flagged</span>*/}
                    <Badge label={"flagged"} variant={"other"} />
                </div>
                <div className={styles.attention_item}>
                    <div className={styles.attention_dot}></div>
                    <div className={styles.attention_meta}>
                        <div className={styles.attention_name} >Auth Manager v3</div>
                        <div className={styles.attention_sub}>pending review · plugin</div>
                    </div>
                    {/*<span className="badge b-w">review</span>*/}
                    <Badge label={"review"} variant={"other"} />
                </div>
                <div className={styles.attention_item}>
                    <div className={styles.attention_dot}></div>
                    <div className={styles.attention_meta}>
                        <div className={styles.attention_name} >user_4471</div>
                        <div className={styles.attention_sub}>abuse report · 3 complaints</div>
                    </div>
                    {/*<span className="badge b-d">flagged</span>*/}
                    <Badge label={"flagged"} variant={"other"} />
                </div>
            </div>
        </div>
    );
};