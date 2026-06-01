import styles from "./UsersList.module.scss";
import {UserDto} from "@repo/shared";
import {Loader} from "@frontend/components/ui";
import {FullUserCard} from "@frontend/components/cards";

type UsersListProps = {
    authors: UserDto[] | undefined;
    isAuthorsLoading: boolean;
}

export const UsersList = ({authors, isAuthorsLoading}: UsersListProps) => {

    return (
        <div className={styles.usersListContainer}>
            {isAuthorsLoading ? <Loader/> : (
                (authors && authors.length) ? authors.map((author) => (
                    <FullUserCard key={author.id} user={author} />
                )) : <h2 className={styles.NoCategories}>Пользователи отсутствуют</h2>
            )}
        </div>
    );
};