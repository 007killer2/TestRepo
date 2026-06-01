import styles from "./DescriptionField.module.scss";
import {Controller} from "react-hook-form";
import {useState} from "react";
import {DescriptionBlockDto, DescriptionBlocksArraySchema} from "@repo/shared";
import {ModeToggle} from "@frontend/components/inputs";
import {Editor} from "@frontend/editor/Editor";
import {JsonEditor} from "@frontend/editor/JsonEditor";
import {DescriptionComponent} from "@frontend/components/ui";
import {CodeIcon, LayoutIcon} from "@frontend/components/icons";


type DescriptionFieldFields = {
    control: any;
}


const modes = [
    {
        value: 'visual',
        label: 'Визуал',
        icon: <LayoutIcon />,
        title: 'Визуальный редактор',
    },
    {
        value: 'json',
        label: 'Код',
        icon: <CodeIcon />,
        title: 'JSON режим',
    },
    {
        value: 'view',
        label: 'Визуал',
        icon: <CodeIcon />,
        title: 'Предпросмотр',
    },
];

export const DescriptionField = ({control}: DescriptionFieldFields) => {
    const [mode, setMode] = useState<string>("visual");//'visual' | 'json' | 'view'

    return (
        <div className={styles.descriptionWrapper}>
            <div className={styles.modeToggle}>
                {/*<button*/}
                {/*    type="button"*/}
                {/*    onClick={() => setIsJsonMode(!isJsonMode)}*/}
                {/*>*/}
                {/*    {isJsonMode ? "Вернуться к редактору" : "JSON режим (Pro)"}*/}
                {/*</button>*/}
                <ModeToggle<string>
                    value={mode}
                    onChange={setMode}
                    options={modes}
                />
            </div>

           <div>
               <Controller
                   name="desc"
                   control={control}
                   render={({ field }) => (
                       mode === "visual" ? (
                               <Editor value={(field.value as DescriptionBlockDto[]) ?? []} onChange={field.onChange}/>
                           // <SectionWrapper title={"Visual Editor"} legendLevel={4} >
                           //          <Editor value={(field.value as DescriptionBlockDto[]) ?? []} onChange={field.onChange}/>
                           // </SectionWrapper>
                       ) : mode === "json" ? (
                               <JsonEditor
                                   value={field.value}
                                   onChange={field.onChange}
                                   schema={DescriptionBlocksArraySchema}
                               />
                           // <SectionWrapper title={"JSON Editor"} legendLevel={4}>
                           //     <JsonEditor
                           //         value={field.value}
                           //         onChange={field.onChange}
                           //         schema={DescriptionBlocksArraySchema}
                           //     />
                           // </SectionWrapper>
                       ) : (
                           <DescriptionComponent
                               blocks={field.value}
                           />
                           // <SectionWrapper className={styles.descriptionBlock} title={"Preview"} legendLevel={4}>
                           //     <DescriptionComponent
                           //         blocks={field.value}
                           //     />
                           // </SectionWrapper>

                       )
                   )}
               />
           </div>
        </div>
    );
};