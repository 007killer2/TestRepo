import styles from './AboutBanner.module.scss';
import aboutImg from '@frontend/assets/home/about_bg.png';
import aboutImg2 from '@frontend/assets/home/about_bg2.png';
import aboutImg3 from '@frontend/assets/home/about_bg3.png';
import aboutImg4 from '@frontend/assets/home/about_bg4.png';
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import {ROUTES} from "@frontend/routes/routes";
import {useTypedNavigate} from "@frontend/hooks/useTypedNavigate";

const imagesArray: string[] = [aboutImg, aboutImg2, aboutImg3, aboutImg4];

export const AboutBanner = () => {
    const [imageIndex, setImageIndex] = useState<number>(0);

    const navigate = useTypedNavigate();

    useEffect(() => {
        const intervalId = setInterval(() => {
            switchImage();
        }, 1000 * 60);

        return () => clearInterval(intervalId);
    }, []);

    const switchImage = () => {
        setImageIndex((prevState) => prevState === imagesArray.length - 1 ? 0 : prevState + 1);
    }

    return (
        <section className={styles.AboutBanner} style={{backgroundImage: `url(${imagesArray[imageIndex]}`}}>
            <div>
                <h1 className={styles.AboutHeader}>Различные модификации для Вашего проекта!</h1>
                <button onClick={() => navigate(ROUTES.CONTENTS.ROOT)} className={styles.CheckoutBtn}>View all contents</button>
            </div>
        </section>
    )
}