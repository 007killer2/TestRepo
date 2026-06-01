// import styles from "./VersionsSelectSection.module.scss";
import {type Control, useFormContext} from "react-hook-form";
import {ResourceDto, SUPPORT_VERSIONS} from "@repo/shared";
import {Badge} from "@frontend/components/badges";
import {RHFCustomSelect} from "@frontend/components/inputs";
import React from "react";

type VersionsSelectSectionProps = {
    control: Control<any>,
}

type ModResource = Extract<ResourceDto, { type: "mod" }>;
export const VersionsSelectSection = ({control}: VersionsSelectSectionProps) => {
    const {formState: {errors}} = useFormContext<ModResource>();
    return (
        <div>
            <label style={{width: "100%"}} htmlFor="mcVersion">
                <span>Versions</span>
                <RHFCustomSelect name={"mcVersion"} multiple={true} control={control} maxSelected={-1}
                              // rules={{
                              //     required: {
                              //         value: true,
                              //         message: "At least 1 version must be selected."
                              //     }
                              // }}

                              options={SUPPORT_VERSIONS.map((version) => {
                                  return {
                                      label: <Badge label={version} variant={version}/>,
                                      value: version,
                                      displayLabel: version
                                  }
                              })}/>
                {errors.mcVersion && (
                    <p>
                        {errors.mcVersion.message}
                    </p>
                )}
            </label>
        </div>
    );
};