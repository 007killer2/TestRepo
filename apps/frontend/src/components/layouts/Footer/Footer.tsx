import styles from './Footer.module.scss';
import {ContactsList} from "@frontend/components/lists";


export const Footer = () => {
    return (
        <footer className={styles.Footer}>
            <h2 className={styles.FooterHeader}>Контакты</h2>
            <ContactsList />
        </footer>
    )
}