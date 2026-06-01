import styles from "./ContentsSelectSection.module.scss";
import React, {Dispatch, SetStateAction} from "react";
import {ContentDto} from "@repo/shared";
import {useModal} from "@frontend/context";
import {SectionWrapper} from "@frontend/components/wrappers";
import {CardImage} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import {CustomButton} from "@frontend/components/inputs";
import {DeleteIcon, PlusIcon} from "@frontend/components/icons";

type ContentsSelectSectionProps = {
    modId: string;
    contentsData?: ContentDto[],
    modContents?: string[];
    setModContents?: Dispatch<SetStateAction<string[]>>;
}

//TODO: Исправить фильтрацию контента по айди ресурса.
// Скорее ввсего придется в ContentDto добавлять поле resourceId
export const ContentsSelectSection = ({modId, contentsData, modContents, setModContents}: ContentsSelectSectionProps) => {
    const {openModal, closeModal} = useModal();
    // const {data: authors, isSuccess: isAuthorsSuccess} = useGetAllUsersQuery({populated: false});
    const handleAddContentClick = () => {
        if (!contentsData || !modContents || !setModContents) return;

        const availableContents = contentsData.filter(content => {
            console.log("modId: ", modId);
            const isFree = false;//!content.resourceId || content.resourceId === modId;

            const isNotAlreadySelected = !modContents.includes(content.id);

            return isFree && isNotAlreadySelected;
        });

        openModal("selectModal", {
            selectData: availableContents,
            selectedValue: modContents,
            confirmSelected: (selectValues) => {
                setModContents(selectValues)
            },
            closeModal: closeModal
        });
    }

    const handleClick = (event: any, id: string) => {
        if (!setModContents) return;
        event.stopPropagation();
        setModContents(prev => prev.filter(cid => cid !== id));
    }

    return (
        <SectionWrapper
            className={styles.contentsSelectSection_Contents}
            title="Contents"
            legendLevel={3}
        >
            {/* Основные контенты из modData */}
            {modContents && modContents.map((id) => {
                const content = contentsData?.find(c => c.id === id);
                if (!content) return null;

                return (
                    <article key={content.id} className={styles.fullContentCard}>
                        <CardImage src={content.images?.[0]} />
                        <p className={styles.contentCardTitle}>{content.title}</p>
                        <Badge label={content.contentType} variant={content.contentType}/>

                        <div className={styles.contentCardControl}>
                            <CustomButton
                                onClick={(event) => handleClick(event, id)}
                                buttonType="danger"
                            >
                                <DeleteIcon width="16" height="16" />
                            </CustomButton>
                        </div>
                    </article>
                );
            })}

            {/* Кнопка "Добавить контент" */}
            <article className={styles.addContent} onClick={(event) => {
                event.stopPropagation();
                handleAddContentClick();
            }}>
                <PlusIcon width="64" height="64" />
            </article>
        </SectionWrapper>
    );
};