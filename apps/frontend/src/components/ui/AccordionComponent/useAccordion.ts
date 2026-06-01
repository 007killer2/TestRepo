import {useEffect, useRef, useState} from "react";

export const useAccordion = (speedPerPx: number = 2, isDefaultOpen: boolean = false) => {
    const [isOpen, setIsOpen] = useState(isDefaultOpen);
    const contentRef = useRef<HTMLDivElement>(null);

    // при монтировании выставляем max-height, если по умолчанию открыт
    useEffect(() => {
        const el = contentRef.current;
        if (!el) return;

        if (isDefaultOpen) {
            el.style.maxHeight = "none"; // полностью раскрыт
        } else {
            el.style.maxHeight = "0px";
        }
    }, [isDefaultOpen]);

    const toggle = () => {
        if (!contentRef.current) return;
        const el = contentRef.current;
        const height = el.scrollHeight;
        const duration = height * speedPerPx;

        el.style.transition = `max-height ${duration}ms ease`;

        if (isOpen) {
            el.style.maxHeight = height + "px";
            requestAnimationFrame(() => {
                el.style.maxHeight = "0px";
            });
        } else {
            el.style.maxHeight = height + "px";
            setTimeout(() => {
                if (el.style.maxHeight !== "0px") el.style.maxHeight = "none";
            }, duration);
        }

        setIsOpen(!isOpen);
    };

    return { isOpen, toggle, contentRef };
};