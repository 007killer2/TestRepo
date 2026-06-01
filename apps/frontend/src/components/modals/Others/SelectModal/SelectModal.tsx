import styles from "./SelectModal.module.scss";
import React, {useState} from "react";
import {ModalContextType} from "@frontend/context";
import {ModalComponent} from "@frontend/components/modals";
import {CardImage} from "@frontend/components/resource";
import {Badge} from "@frontend/components/badges";
import {CustomButton, CustomInput} from "@frontend/components/inputs";

type SelectProps = {
    selectData: any;
    selectedValue: string[];
    // setSelectedValue: React.Dispatch<React.SetStateAction<string[]>>;
    confirmSelected: (selectValues: string[]) => void;
    closeModal: ModalContextType["closeModal"];
}

export const SelectModal = ({selectData, selectedValue, confirmSelected, closeModal}: SelectProps) => {
    const [selectedContents, setSelectedContents] = useState<string[]>(selectedValue ?? []);

    const confirm = () => {
        if (confirmSelected) {
            confirmSelected(selectedContents);
            closeModal();
        }
    }

    return (
        <ModalComponent onClose={closeModal} title={"Select contents"} size={"lg"}>
            <div>
                <p>Выберите контент, который хотите добавить:</p>
                <ul className={styles.selectItems}>
                    {selectData && selectData.length > 0 && selectData.map((content: any) => (
                        <article onClick={() => {
                            setSelectedContents(prev =>
                                prev.includes(content.id)
                                    ? prev.filter(id => id !== content.id) // повторный клик снимает выбор
                                    : [...prev, content.id]
                            );

                        }} key={content.id} className={styles.fullContentCard}>
                            {/*<AvatarCircle avatarSize={"medium"} avatar={content.images[0]}/>*/}
                            <CardImage src={content.images[0]}/>
                            <p className={styles.contentCardTitle}>{content.title}</p>
                            {/*<p>{content.contentType}</p>*/}
                            <Badge label={content.contentType} variant={content.contentType}/>
                            <div className={styles.contentCardControl}>
                                <CustomInput name={"select"} type={"checkbox"}
                                             checked={selectedContents.includes(content.id)}
                                             readonly/>
                            </div>


                        </article>
                    ))}
                </ul>
                <CustomButton onClick={confirm} title={"Confirm"}/>
            </div>
        </ModalComponent>
    );
};