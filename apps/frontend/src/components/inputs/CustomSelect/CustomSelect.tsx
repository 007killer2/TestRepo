import styles from "./CustomSelect.module.scss";
import React, {useEffect, useRef, useState} from "react";

import {createPortal} from "react-dom";
import {CustomButton} from "@frontend/components/inputs";
import {ArrowDown, ArrowUp} from "@frontend/components/icons";


// Select types
export type SelectValue = string;

export type SelectOption = {
    value: SelectValue;
    label: React.ReactNode;     // что отображаем в списке
    displayLabel?: string;      // fallback для поиска / aria
};

export type CustomSelectProps = {
    value: SelectValue | SelectValue[] | null;
    onChange: (value: SelectValue | SelectValue[] | null) => void;
    options: SelectOption[];
    multiple?: boolean;
    renderLabel?: (option: SelectOption) => React.ReactNode;
    maxSelected?: number;
    disable?: boolean;
    placeholder?: string;
};


export const CustomSelect = ({
                                 value,
                                 onChange,
                                 options,
                                 multiple = false,
                                 renderLabel,
                                 maxSelected = 5,
                                 disable = false,
                                 placeholder = "Выберите"
                             }: CustomSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [coords, setCoords] = useState<{ top: number; left: number; width: number } | null>(null);

    // Позиционирование
    useEffect(() => {
        if (isOpen && ref.current) {
            const rect = ref.current.getBoundingClientRect();
            setCoords({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX, width: rect.width });
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const update = () => {
            if (ref.current) {
                const rect = ref.current.getBoundingClientRect();
                setCoords({ top: rect.bottom + window.scrollY, left: rect.left + window.scrollX, width: rect.width });
            }
        };

        window.addEventListener("scroll", update, true);
        window.addEventListener("resize", update);

        update();

        return () => {
            window.removeEventListener("scroll", update, true);
            window.removeEventListener("resize", update);
        };
    }, [isOpen]);

    // Закрытие при клике вне
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                ref.current &&
                !ref.current.contains(e.target as Node) &&
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Выбор опции
    const handleSelectOption = (option: SelectOption) => {
        if (multiple) {
            const current = Array.isArray(value) ? value : [];
            const exists = current.includes(option.value);
            let newValue: SelectValue[];

            if (exists) {
                newValue = current.filter((v) => v !== option.value);
            } else {
                if (current.length >= maxSelected && maxSelected !== -1) return;
                newValue = [...current, option.value];
            }

            onChange(newValue);
        } else {
            onChange(option.value);
            setIsOpen(false);
        }
    };

    const renderSelected = (): React.ReactNode => {
        if (multiple) {
            const selectedValues = Array.isArray(value) ? value : [];
            if (!selectedValues.length) return placeholder;

            return options
                .filter((o) => selectedValues.includes(o.value))
                .map((o, i) => (
                    <span key={o.value}>
            {renderLabel ? renderLabel(o) : o.displayLabel || o.label}
                        {i < selectedValues.length - 1 ? ", " : ""}
          </span>
                ));
        } else {
            if (!value) return placeholder;
            const opt = options.find((o) => o.value === value);
            return opt ? (renderLabel ? renderLabel(opt) : opt.displayLabel || opt.label) : value;
        }
    };

    return (
        <div ref={ref} className={styles.customSelect}>
            <CustomButton
                disabled={disable}
                className={`${styles.customSelect__btn} ${isOpen ? styles.active : ""}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div>{renderSelected()}</div>
                <div className={styles.customSelect__Arrow}>{isOpen ? <ArrowUp /> : <ArrowDown />}</div>
            </CustomButton>

            {isOpen &&
                createPortal(
                    <div
                        ref={dropdownRef}
                        className={`${styles.customSelectOptions} ${isOpen ? styles.open : ""}`}
                        style={{
                            position: "absolute",
                            top: coords?.top ?? 0,
                            left: coords?.left ?? 0,
                            width: coords?.width ?? "auto",
                        }}
                    >
                        <div className={styles.customSelectOptionsInner}>
                            {options.map((option) => {
                                const isSelected = multiple
                                    ? Array.isArray(value) && value.includes(option.value)
                                    : value === option.value;

                                return (
                                    <div
                                        key={option.value}
                                        className={`${styles.customSelectOptionsOption} ${isSelected ? styles.active : ""}`}
                                        onClick={() => handleSelectOption(option)}
                                    >
                                        {option.label}
                                    </div>
                                );
                            })}
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
};