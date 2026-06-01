import styles from './Pagination.module.scss';
import {useEffect, useState} from "react";
import adtLogo from "@frontend/assets/adt_logo.png";
import {BACKEND_URL} from "@frontend/utils/constants";

type PaginationProps = {
    // productId: string;
    // productTitle: string;
    images: string[];
}
//{productId, productTitle, productImage}: PaginationProp
// export const Pagination = ({images}: PaginationProps) => {
//     const [currentImage, setCurrentImage] = useState(0);
//
//     useEffect(() => {
//         //Устанавливаем самое первое изображение
//         setCurrentImage(0);
//     }, []);
//
//     const switchImage = (index: any) => {
//         setCurrentImage(index);
//     }
//
//
//     return (
//         <div className={styles.Pagination}>
//             <div className={styles.pagination}>
//                 {images.map((image: string, index) => (
//                     <div key={index} className={styles.paginationItem}>
//                         <img onClick={() => switchImage(index)} src={`${BACKEND_URL}${image}`} alt="product"
//                              className={`${styles.paginationImg} ${index === currentImage ? styles.selected : ''}`}/>
//                     </div>
//                 ))}
//             </div>
//             <img className={`${styles.ProductImg}`} src={`${BACKEND_URL}${images[currentImage]}`} alt={""}/>
//         </div>
//     )
// }

const placeholderImage = adtLogo;//"/images/placeholder.png"; // путь к заранее добавленной картинке

export const Pagination = ({ images }: PaginationProps) => {
    const [currentImage, setCurrentImage] = useState(0);

    // Всегда устанавливаем первое изображение корректно
    useEffect(() => {
        setCurrentImage(0);
    }, [images]);

    const switchImage = (index: number) => {
        if (index >= 0 && index < images.length) {
            setCurrentImage(index);
        }
    };

    const displayedImages = images.length > 0 ? images : [placeholderImage];
    const mainImage = displayedImages[currentImage] || placeholderImage;

    return (
        <div className={styles.Pagination}>
            <div className={styles.pagination}>
                {displayedImages.map((image: string, index: number) => (
                    <div key={index} className={styles.paginationItem}>
                        <img
                            onClick={() => switchImage(index)}
                            src={image.startsWith("http") ? image : `${BACKEND_URL}${image}`}
                            alt="product"
                            className={`${styles.paginationImg} ${index === currentImage ? styles.selected : ''}`}
                        />
                    </div>
                ))}
            </div>

            <img
                className={styles.ProductImg}
                src={mainImage.startsWith("http") ? mainImage : `${BACKEND_URL}${mainImage}`}
                alt=""
            />
        </div>
    );
};