import type {Control} from "react-hook-form";
import {EnumContentType} from "@repo/shared";
import {Badge} from "@frontend/components/badges";
import {RHFCustomSelect} from "@frontend/components/inputs";
import React from "react";

type ContentTypeSelectSectionProps = {
    control: Control<any>;
}

export const ContentTypeSelectSection = ({control}: ContentTypeSelectSectionProps) => {
    return (
        <div>
            <label htmlFor="contentType">
                <span>Content type</span>
                <RHFCustomSelect name={"contentType"} control={control}
                              options={Object.values(EnumContentType).map((contentType) => {
                                  return {
                                      label: <Badge label={contentType} variant={contentType}/>,
                                      value: contentType,
                                      displayLabel: contentType
                                  }
                              })}/>
            </label>
        </div>
    );
};