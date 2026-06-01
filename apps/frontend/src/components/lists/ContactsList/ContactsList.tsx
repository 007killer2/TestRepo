import styles from "./ContactsList.module.scss";
import {useEffect} from "react";
import type {FetchBaseQueryError} from "@reduxjs/toolkit/query";
import {toast} from "react-toastify";
import {useGetAllUsersQuery} from "@frontend/api/API";
import {CustomErrorToast} from "@frontend/components/notifications";
import {Loader} from "@frontend/components/ui";
import {ContactCard} from "@frontend/components/cards";

type ContactsListProps = {}

// const getAdmins = (authors: UserResponseDto[]): UserResponseDto[] => {
//     return authors.filter(author => author.role === EnumUserRole.ADMIN);
// }

export const ContactsList = ({}: ContactsListProps) => {
    //TODO: Done
    const {data: authors, isLoading: isAuthorsLoading, error: authorsError} = useGetAllUsersQuery({
        role: 'admin'
    });
    // const filteredAuthors = authors ? getAdmins(authors.items) : [];

    useEffect(() => {
        if (!authorsError) return;

        let message = "Unknown error";

        // Проверяем, что это ошибка от fetchBaseQuery
        if ((authorsError as FetchBaseQueryError).status) {
            const err = authorsError as FetchBaseQueryError;
            message = (err.data as any)?.message || err.data || message;
        }
        // Если это сериализованная ошибка JS
        else if ((authorsError as any).message) {
            message = (authorsError as any).message;
        }

        toast.error(<CustomErrorToast title="Ошибка загрузки авторов" message={message} />, {
            autoClose: 3000,
        });
    }, [authorsError]);

    return (
        <div className={styles.contactsList}>
            {isAuthorsLoading ? <Loader /> :

                authors && authors.items.length > 0 && (
                    authors.items.map((author) => {
                        return <ContactCard key={author.id} user={author}/>;
                    }))

            }
        </div>
    );
};