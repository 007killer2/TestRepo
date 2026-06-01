import styles from "./ContactCard.module.scss";
import {UserDto} from "@repo/shared";
import {NavLink} from "react-router-dom";
import {ROUTES} from "@frontend/routes/routes";
import {AvatarCircle} from "@frontend/components/ui";
import {Badge} from "@frontend/components/badges";


type ContactCardProps = {
    user: UserDto;
}

export const ContactCard = ({user}: ContactCardProps) => {

    // console.log("ContactCard render");

    return (
        <article key={user.id} className={styles.ContactCardContainer}>
            <NavLink to={ROUTES.PROFILE.ROOT.build({userId: user.id})} className={`${styles.ContactCard} ${styles.contactCardLeft}`}>
                <AvatarCircle avatarSize={"medium"} avatar={user.avatar} />
                <div className={styles.userCardBaseInfo}>
                    <p>{user.username}</p>
                    <Badge label={user.role} variant={user.role} />
                </div>
            </NavLink>
            {/*<div className={`${styles.Socials} ${styles.ContactCard}`}>*/}
            {/*    <h4>Полезные ссылки</h4>*/}
            {/*    <div className={styles.SocialsLinks}>*/}
            {/*        /!*{user.links && user.links.length > 0 ? (*!/*/}
            {/*        /!*    user.links.map((link: UserLinkDto) => (*!/*/}
            {/*        /!*        <a key={link.type} href={link.url} target="_blank" rel="noreferrer">*!/*/}
            {/*        /!*            {getSocialIconByType(link.type)}*!/*/}
            {/*        /!*        </a>*!/*/}
            {/*        /!*    ))) : (*!/*/}
            {/*        /!*    <div>*!/*/}
            {/*        /!*        <p className={styles.socialLinksEmpty}>Нет доступных ссылок</p>*!/*/}
            {/*        /!*    </div>*!/*/}
            {/*        /!*)}*!/*/}
            {/*    </div>*/}
            {/*</div>*/}
        </article>
    );
};