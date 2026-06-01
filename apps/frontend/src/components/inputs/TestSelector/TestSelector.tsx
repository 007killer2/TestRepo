import styles from './TestSelector.module.scss';
import React, {
    type CSSProperties,
    type KeyboardEvent,
    type ReactNode,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SelectOption<V = string> {
    value: V;
    label: string;
    disabled?: boolean;
    group?: string;
}

interface BaseSelectProps<V> {
    /** Static options list */
    options?: SelectOption<V>[];
    /** Placeholder text */
    placeholder?: string;
    /** Field label */
    label?: string;
    /** Validation error message */
    error?: string;
    /** Hint text below the field */
    hint?: string;
    /** Disables the control */
    disabled?: boolean;
    /** Shows a loading spinner inside the dropdown */
    loading?: boolean;
    /** Enables search/filter input inside the dropdown */
    searchable?: boolean;
    /** Shows a clear button when a value is selected */
    clearable?: boolean;
    /**
     * Async options loader. Called on every search query change.
     * Return a promise with matched options.
     */
    loadOptions?: (inputValue: string) => Promise<SelectOption<V>[]>;
    /**
     * Pre-load options on mount:
     * - true  → call loadOptions('') immediately
     * - false → only load on user input (default)
     * - SelectOption<V>[] → show these options initially, load on search
     */
    defaultOptions?: boolean | SelectOption<V>[];
    /** Debounce delay in ms for async search (default: 300) */
    debounceMs?: number;
    /** Message shown when no options match the search */
    noOptionsMessage?: string | ((inputValue: string) => string);
    /** Message shown while options are loading */
    loadingMessage?: string;
    /**
     * Number of options above which virtual scrolling is enabled.
     * Default: 100
     */
    virtualizeThreshold?: number;
    /** Height of each option row in px for virtual scroll. Default: 36 */
    optionHeight?: number;
    /** Max visible rows before the dropdown scrolls. Default: 8 */
    maxVisibleOptions?: number;
    /** Extra class on the root element */
    className?: string;
    /** Render prop for custom option display */
    renderOption?: (option: SelectOption<V>, isSelected: boolean) => ReactNode;
    /** Render prop for selected value display (single mode) */
    renderValue?: (option: SelectOption<V>) => ReactNode;
}

type SingleSelectProps<V> = BaseSelectProps<V> & {
    multiple?: false;
    value?: V | null;
    onChange?: (value: V | null) => void;
};

type MultiSelectProps<V> = BaseSelectProps<V> & {
    multiple: true;
    value?: V[];
    onChange?: (value: V[]) => void;
};

export type SelectProps<V = string> = SingleSelectProps<V> | MultiSelectProps<V>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState<T>(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}

function useVirtualList(
    totalCount: number,
    itemHeight: number,
    containerRef: React.RefObject<HTMLElement | null>,
    enabled: boolean,
) {
    const [scrollTop, setScrollTop] = useState(0);
    const [containerHeight, setContainerHeight] = useState(0);

    useEffect(() => {
        if (!enabled) return;
        const el = containerRef.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => {
            setContainerHeight(entry.contentRect.height);
        });
        observer.observe(el);
        setContainerHeight(el.clientHeight);
        return () => observer.disconnect();
    }, [containerRef, enabled]);

    useEffect(() => {
        if (!enabled) return;
        const el = containerRef.current;
        if (!el) return;
        const handler = () => setScrollTop(el.scrollTop);
        el.addEventListener('scroll', handler, {passive: true});
        return () => el.removeEventListener('scroll', handler);
    }, [containerRef, enabled]);

    if (!enabled) {
        return {
            virtualItems: Array.from({length: totalCount}, (_, i) => ({index: i, offsetTop: 0})),
            totalHeight: totalCount * itemHeight,
            isVirtual: false,
        };
    }

    const overscan = 4;
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
        totalCount - 1,
        Math.floor((scrollTop + containerHeight) / itemHeight) + overscan,
    );

    const virtualItems = Array.from({length: endIndex - startIndex + 1}, (_, i) => ({
        index: startIndex + i,
        offsetTop: (startIndex + i) * itemHeight,
    }));

    return {
        virtualItems,
        totalHeight: totalCount * itemHeight,
        isVirtual: true,
    };
}

function useClickOutside(
    ref: React.RefObject<HTMLElement | null>,
    handler: () => void,
    enabled: boolean,
) {
    useEffect(() => {
        if (!enabled) return;
        const listener = (e: MouseEvent | TouchEvent) => {
            if (!ref.current || ref.current.contains(e.target as Node)) return;
            handler();
        };
        document.addEventListener('mousedown', listener);
        document.addEventListener('touchstart', listener);
        return () => {
            document.removeEventListener('mousedown', listener);
            document.removeEventListener('touchstart', listener);
        };
    }, [ref, handler, enabled]);
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Select<V = string>(props: SelectProps<V>) {
    const {
        options: staticOptions,
        placeholder = 'Select…',
        label,
        error,
        hint,
        disabled = false,
        loading: externalLoading = false,
        searchable = true,
        clearable = false,
        loadOptions,
        defaultOptions = false,
        debounceMs = 300,
        noOptionsMessage = 'No options',
        loadingMessage = 'Loading…',
        virtualizeThreshold = 100,
        optionHeight = 36,
        maxVisibleOptions = 8,
        className,
        renderOption,
        renderValue,
        multiple,
        value,
        onChange,
    } = props;

    const uid = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [searchValue, setSearchValue] = useState('');
    const [asyncOptions, setAsyncOptions] = useState<SelectOption<V>[]>([]);
    const [asyncLoading, setAsyncLoading] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [hasLoadedDefault, setHasLoadedDefault] = useState(false);
    const [focusedTagIndex, setFocusedTagIndex] = useState(-1);

    const debouncedSearch = useDebounce(searchValue, debounceMs);
    const isLoading = externalLoading || asyncLoading;
    const isAsync = Boolean(loadOptions);

    useClickOutside(rootRef, () => handleClose(), isOpen);

    // ── Options resolution ───────────────────────────────────────────────────

    const baseOptions = useMemo<SelectOption<V>[]>(() => {
        if (isAsync) {
            if (!hasLoadedDefault) return [];
            if (Array.isArray(defaultOptions)) return defaultOptions;
            return asyncOptions;
        }
        return staticOptions ?? [];
    }, [isAsync, hasLoadedDefault, defaultOptions, asyncOptions, staticOptions]);

    const filteredOptions = useMemo<SelectOption<V>[]>(() => {
        if (isAsync) return asyncOptions;
        if (!searchValue.trim()) return baseOptions;
        const lower = searchValue.toLowerCase();
        return baseOptions.filter((o) => o.label.toLowerCase().includes(lower));
    }, [isAsync, asyncOptions, baseOptions, searchValue]);

    useEffect(() => {
        if (!loadOptions) return;

        if (!hasLoadedDefault) {
            if (defaultOptions === true) {
                setAsyncLoading(true);
                loadOptions('')
                    .then((opts) => {
                        setAsyncOptions(opts);
                        setHasLoadedDefault(true);
                    })
                    .finally(() => setAsyncLoading(false));
            } else if (Array.isArray(defaultOptions)) {
                setHasLoadedDefault(true);
                if (!isOpen) return;
                // Load async when search changes
            } else {
                setHasLoadedDefault(true);
            }
            return;
        }

        if (!isOpen) return;

        setAsyncLoading(true);
        loadOptions(debouncedSearch)
            .then(setAsyncOptions)
            .finally(() => setAsyncLoading(false));
    }, [debouncedSearch, isOpen, loadOptions, defaultOptions, hasLoadedDefault]);

    // ── Value helpers ────────────────────────────────────────────────────────

    const selectedValues = useMemo<V[]>(() => {
        if (multiple) return (value as V[] | undefined) ?? [];
        const v = value as V | null | undefined;
        return v != null ? [v] : [];
    }, [multiple, value]);

    const selectedOptions = useMemo<SelectOption<V>[]>(() => {
        const allOptions = isAsync ? asyncOptions : (staticOptions ?? []);
        console.log("selectedValues: ", selectedValues);
        return selectedValues.map(
            (v) => allOptions.find((o) => o.value === v) ?? {value: v, label: String(v)},
        );
    }, [selectedValues, isAsync, asyncOptions, staticOptions]);

    const isSelected = useCallback((v: V) => selectedValues.includes(v), [selectedValues]);

    // ── Handlers ─────────────────────────────────────────────────────────────

    const handleClose = useCallback(() => {
        setIsOpen(false);
        setSearchValue('');
        setHighlightedIndex(-1);
        if (isAsync && !Array.isArray(defaultOptions) && defaultOptions !== true) {
            setAsyncOptions([]);
        }
    }, [isAsync, defaultOptions]);

    const handleOpen = useCallback(() => {
        if (disabled) return;
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 0);
    }, [disabled]);

    const handleSelect = useCallback(
        (option: SelectOption<V>) => {
            if (option.disabled) return;
            if (multiple) {
                const next = isSelected(option.value)
                    ? selectedValues.filter((v) => v !== option.value)
                    : [...selectedValues, option.value];
                (onChange as MultiSelectProps<V>['onChange'])?.(next);
            } else {
                (onChange as SingleSelectProps<V>['onChange'])?.(option.value);
                handleClose();
            }
        },
        [multiple, isSelected, selectedValues, onChange, handleClose],
    );

    const handleClear = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation();
            if (multiple) {
                (onChange as MultiSelectProps<V>['onChange'])?.([]);
            } else {
                (onChange as SingleSelectProps<V>['onChange'])?.(null);
            }
        },
        [multiple, onChange],
    );

    const removeTag = useCallback(
        (val: V, e: React.MouseEvent) => {
            e.stopPropagation();
            if (!multiple) return;
            const next = selectedValues.filter((v) => v !== val);
            (onChange as MultiSelectProps<V>['onChange'])?.(next);
        },
        [multiple, selectedValues, onChange],
    );

    // ── Keyboard navigation ──────────────────────────────────────────────────

    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLElement>) => {
            if (!isOpen) {
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    handleOpen();
                }
                return;
            }

            switch (e.key) {
                case 'ArrowDown': {
                    e.preventDefault();
                    setHighlightedIndex((i) => {
                        const next = Math.min(i + 1, filteredOptions.length - 1);
                        scrollToIndex(next);
                        return next;
                    });
                    break;
                }
                case 'ArrowUp': {
                    e.preventDefault();
                    setHighlightedIndex((i) => {
                        const next = Math.max(i - 1, 0);
                        scrollToIndex(next);
                        return next;
                    });
                    break;
                }
                case 'ArrowLeft': {
                    if (!multiple) break;

                    if (searchValue !== '') break;

                    e.preventDefault();
                    setFocusedTagIndex((i) =>
                        i === -1
                            ? selectedValues.length - 1
                            : Math.max(0, i - 1),
                    );
                    break;
                }

                case 'ArrowRight': {
                    if (!multiple || focusedTagIndex === -1) break;

                    e.preventDefault();
                    if (focusedTagIndex >= selectedValues.length - 1) {
                        setFocusedTagIndex(-1);
                        inputRef.current?.focus();
                    } else {
                        setFocusedTagIndex((i) => i + 1);
                    }
                    break;
                }

                case 'Delete': {
                    if (!multiple || focusedTagIndex === -1) break;
                    e.preventDefault();
                    const next = selectedValues.filter((_, i) => i !== focusedTagIndex);
                    (onChange as MultiSelectProps<V>['onChange'])?.(next);
                    setFocusedTagIndex(next.length === 0 ? -1 : Math.min(focusedTagIndex, next.length - 1));
                    break;
                }

                case 'Backspace': {
                    if (multiple && focusedTagIndex !== -1) {
                        const next = selectedValues.filter((_, i) => i !== focusedTagIndex);
                        (onChange as MultiSelectProps<V>['onChange'])?.(next);
                        setFocusedTagIndex(next.length === 0 ? -1 : Math.min(focusedTagIndex, next.length - 1));
                    } else if (multiple && searchValue === '' && selectedValues.length > 0) {
                        (onChange as MultiSelectProps<V>['onChange'])?.(selectedValues.slice(0, -1));
                    }
                    break;
                }
                case 'Enter': {
                    e.preventDefault();
                    if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
                        handleSelect(filteredOptions[highlightedIndex]);
                    }
                    break;
                }
                case 'Escape': {
                    e.preventDefault();
                    handleClose();
                    break;
                }
                case 'Tab': {
                    handleClose();
                    break;
                }
            }
        },
        [
            isOpen,
            handleOpen,
            filteredOptions,
            highlightedIndex,
            handleSelect,
            handleClose,
            multiple,
            searchValue,
            selectedValues,
            focusedTagIndex,
            onChange,
        ],
    );

    const scrollToIndex = (index: number) => {
        const el = listRef.current;
        if (!el) return;
        const top = index * optionHeight;
        const bottom = top + optionHeight;
        if (top < el.scrollTop) el.scrollTop = top;
        else if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight;
    };

    useEffect(() => {
        setHighlightedIndex(-1);
    }, [filteredOptions.length]);

    // ── Virtualization ───────────────────────────────────────────────────────

    const shouldVirtualize = filteredOptions.length >= virtualizeThreshold;
    const dropdownHeight = Math.min(filteredOptions.length, maxVisibleOptions) * optionHeight;
    const {virtualItems, totalHeight, isVirtual} = useVirtualList(
        filteredOptions.length,
        optionHeight,
        listRef,
        shouldVirtualize && isOpen,
    );

    // ── No-options message ───────────────────────────────────────────────────

    const noOptionsText = useMemo(() => {
        if (typeof noOptionsMessage === 'function') return noOptionsMessage(searchValue);
        return noOptionsMessage;
    }, [noOptionsMessage, searchValue]);

    // ── Display values ───────────────────────────────────────────────────────

    const hasValue = selectedValues.length > 0;
    const showClear = clearable && hasValue && !disabled;

    // ── Render ───────────────────────────────────────────────────────────────

    const listboxId = `${uid}-listbox`;
    const labelId = `${uid}-label`;

    return (
        <div
            ref={rootRef}
            className={[styles.s_root, className].filter(Boolean).join(' ')}
            data-open={isOpen}
            data-error={Boolean(error)}
            data-disabled={disabled}
        >
            {label && (
                <label id={labelId} className={styles.s_label} onClick={handleOpen}>
                    {label}
                </label>
            )}

            <div
                className={styles.s_control}
                role="combobox"
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                aria-labelledby={label ? labelId : undefined}
                aria-controls={listboxId}
                aria-disabled={disabled}
                tabIndex={disabled ? -1 : 0}
                onClick={isOpen ? undefined : handleOpen}
                onKeyDown={handleKeyDown}
            >
                <div className={styles.s_value__area}>
                    {multiple ? (
                        <>
                            {selectedOptions.map((opt) => (
                                <span
                                    key={String(opt.value)}
                                    className={styles.s_tag}
                                    data-focused={focusedTagIndex === selectedOptions.indexOf(opt)}
                                >
                            <span className={styles.s_tag__label}>{opt.label}</span>
                            <button
                                type="button"
                                className={styles.s_tag__remove}
                                aria-label={`Remove ${opt.label}`}
                                onClick={(e) => removeTag(opt.value, e)}
                                tabIndex={-1}
                            >
                                ×
                            </button>
                        </span>
                            ))}
                            {searchable && (
                                <input
                                    ref={inputRef}
                                    className={styles.s_search}
                                    value={searchValue}
                                    placeholder={hasValue ? '' : placeholder}
                                    onChange={(e) => {
                                        setSearchValue(e.target.value);
                                        setFocusedTagIndex(-1);
                                    }}
                                    onKeyDown={(e) => {
                                        e.stopPropagation();
                                        handleKeyDown(e);
                                    }}
                                    disabled={disabled}
                                    tabIndex={-1}
                                    aria-autocomplete="list"
                                    aria-controls={listboxId}
                                />
                            )}
                            {!hasValue && !searchable && (
                                <span className={styles.s_placeholder}>{placeholder}</span>
                            )}
                        </>
                    ) : (
                        <>
                            {hasValue && !searchValue ? (
                                <span className={styles.s_single__value}>
                            {renderValue ? renderValue(selectedOptions[0]) : selectedOptions[0]?.label}
                        </span>
                            ) : !searchable || !isOpen ? (
                                !hasValue && <span className={styles.s_placeholder}>{placeholder}</span>
                            ) : null}
                            {searchable && isOpen && (
                                <input
                                    ref={inputRef}
                                    className={styles.s_search}
                                    value={searchValue}
                                    placeholder={selectedOptions[0]?.label ?? placeholder}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    onKeyDown={(e) => {
                                        e.stopPropagation();
                                        handleKeyDown(e);
                                    }}
                                    disabled={disabled}
                                    tabIndex={-1}
                                    aria-autocomplete="list"
                                    aria-controls={listboxId}
                                />
                            )}
                        </>
                    )}
                </div>

                <div className={styles.s_indicators}>
                    {isLoading && (
                        <span className={styles.s_spinner} aria-hidden="true"/>
                    )}
                    {showClear && (
                        <button
                            type="button"
                            className={styles.s_clear}
                            aria-label="Clear selection"
                            onClick={handleClear}
                            tabIndex={-1}
                        >
                            ×
                        </button>
                    )}
                    <span className={styles.s_arrow} aria-hidden="true" data-open={isOpen} onClick={handleClose}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                          strokeLinejoin="round"/>
                </svg>
            </span>
                </div>
            </div>

            {isOpen && (
                <div className={styles.s_dropdown} role="presentation">
                    <ul
                        ref={listRef}
                        id={listboxId}
                        className={styles.s_listbox}
                        role="listbox"
                        aria-multiselectable={multiple}
                        aria-label={label}
                        style={{height: dropdownHeight || undefined, overflowY: 'auto'}}
                    >
                        {isLoading && filteredOptions.length === 0 ? (
                            <li className={styles.s_message} role="status">
                                {loadingMessage}
                            </li>
                        ) : filteredOptions.length === 0 ? (
                            <li className={styles.s_message} role="status">
                                {noOptionsText}
                            </li>
                        ) : isVirtual ? (
                            <div style={{height: totalHeight, position: 'relative'}}>
                                {virtualItems.map(({index, offsetTop}) => {
                                    const opt = filteredOptions[index];
                                    const selected = isSelected(opt.value);
                                    return (
                                        <li
                                            key={String(opt.value)}
                                            id={`${uid}-opt-${index}`}
                                            role="option"
                                            aria-selected={selected}
                                            aria-disabled={opt.disabled}
                                            data-highlighted={highlightedIndex === index}
                                            data-selected={selected}
                                            data-disabled={opt.disabled}
                                            className={styles.s_option}
                                            style={{
                                                position: 'absolute',
                                                top: 0,
                                                transform: `translateY(${offsetTop}px)`,
                                                width: '100%',
                                                height: optionHeight,
                                            } as CSSProperties}
                                            onMouseEnter={() => setHighlightedIndex(index)}
                                            onClick={() => handleSelect(opt)}
                                        >
                                            {renderOption ? (
                                                renderOption(opt, selected)
                                            ) : (
                                                <DefaultOption option={opt} selected={selected}
                                                               multiple={Boolean(multiple)}/>
                                            )}
                                        </li>
                                    );
                                })}
                            </div>
                        ) : (
                            filteredOptions.map((opt, index) => {
                                const selected = isSelected(opt.value);
                                return (
                                    <li
                                        key={String(opt.value)}
                                        id={`${uid}-opt-${index}`}
                                        role="option"
                                        aria-selected={selected}
                                        aria-disabled={opt.disabled}
                                        data-highlighted={highlightedIndex === index}
                                        data-selected={selected}
                                        data-disabled={opt.disabled}
                                        className={styles.s_option}
                                        style={{height: optionHeight} as CSSProperties}
                                        onMouseEnter={() => setHighlightedIndex(index)}
                                        onClick={() => handleSelect(opt)}
                                    >
                                        {renderOption ? (
                                            renderOption(opt, selected)
                                        ) : (
                                            <DefaultOption option={opt} selected={selected}
                                                           multiple={Boolean(multiple)}/>
                                        )}
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </div>
            )}

            {error && <p className={styles.s_error} role="alert">{error}</p>}
            {hint && !error && <p className={styles.s_hint}>{hint}</p>}
        </div>
    );
}

// ─── Default Option Renderer ──────────────────────────────────────────────────

function DefaultOption<V>({
                              option,
                              selected,
                              multiple,
                          }: {
    option: SelectOption<V>;
    selected: boolean;
    multiple: boolean;
}) {
    return (
        <span className={styles.s_option__inner}>
      {multiple && (
          <span className={styles.s_checkbox} aria-hidden="true">
          {selected && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M1.5 5L3.9 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                        strokeLinejoin="round"/>
              </svg>
          )}
        </span>
      )}
            <span className={styles.s_option__label}>{option.label}</span>
            {!multiple && selected && (
                <svg className={styles.s_check__icon} width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
                          strokeLinejoin="round"/>
                </svg>
            )}
    </span>
    );
}

// ─── CSS (inject once) ────────────────────────────────────────────────────────

const SELECT_CSS = `
.s_root {
  --s-bg:              var(--color-bg);
  --s-bg-hover:        var(--color-section-bg);
  --s-bg-selected:     var(--c-prime-dim);
  --s-bg-highlighted:  var(--color-card-bg);

  --s-border:          1px solid var(--color-border-mid);
  --s-border-focus:    1px solid var(--color-border-focus);
  --s-border-error:    1px solid var(--color-border-error);

  --s-text:            var(--color-text);
  --s-text-muted:      var(--color-text-muted);
  --s-text-selected:   var(--color-prime);

  --s-tag-bg:          var(--c-prime-dim);
  --s-tag-text:        var(--color-prime);

  --s-accent:          var(--color-border-focus);
  --s-shadow:          var(--shadow-card);
  position: relative;
  font-family: inherit;
  font-size: 14px;
}

@media (prefers-color-scheme: dark) {
  .s_root {
  --s-bg:              var(--color-bg);
  --s-bg-hover:        var(--color-section-bg);
  --s-bg-selected:     var(--c-prime-dim);
  --s-bg-highlighted:  var(--color-card-bg);

  --s-border:          1px solid var(--color-border-mid);
  --s-border-focus:    1px solid var(--color-border-focus);
  --s-border-error:    1px solid var(--color-border-error);

  --s-text:            var(--color-text);
  --s-text-muted:      var(--color-text-muted);
  --s-text-selected:   var(--color-prime);

  --s-tag-bg:          var(--c-prime-dim);
  --s-tag-text:        var(--color-prime);

  --s-accent:          var(--color-border-focus);
  --s-shadow:          var(--shadow-card);
  }
}

.s_label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--s-text);
  margin-bottom: 6px;
  cursor: pointer;
}

.s_control {
  display: flex;
  align-items: center;
  min-height: 40px;
  padding: 4px 8px 4px 12px;
  background: var(--s-bg);
  border: var(--s-border);
  border-radius: var(--s-radius);
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
  gap: 4px;
}

.s_control:focus,
.s_root[data-open="true"] .s_control {
  border: 1px solid var(--color-secondary);
  box-shadow: 0 0 0 3px rgba(99,102,241,0.15);
}

.s_root[data-error="true"] .s_control {
  border: var(--s-border-error);
}

.s_root[data-error="true"] .s_control:focus,
.s_root[data-error="true"][data-open="true"] .s_control {
  box-shadow: 0 0 0 3px rgba(239,68,68,0.15);
}

.s_root[data-disabled="true"] .s_control {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.s_value-area {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.s_placeholder {
  color: var(--s-text-muted);
  user-select: none;
}

.s_single__value {
  color: var(--s-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.s__search {
  border: none;
  outline: none;
  background: transparent;
  color: var(--s-text);
  font-size: inherit;
  font-family: inherit;
  min-width: 80px;
  flex: 1;
  padding: 0;
  line-height: 1.4;
}

.s_tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--s-tag-bg);
  color: var(--s-tag-text);
  border-radius: 4px;
  padding: 2px 6px 2px 8px;
  font-size: 12px;
  font-weight: 500;
  max-width: 160px;
}

.s_tag[data-focused="true"] {
    border: 2px solid var(--color-secondary);
    outline-offset: 1px;
    opacity: 1;
}

.s_tag__label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.s_tag__remove {
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: inherit;
  opacity: 0.6;
  font-size: 16px;
  line-height: 1;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.s_tag-remove:hover { opacity: 1; }

.s_indicators {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding-left: 4px;
}

.s_clear {
  background: none;
  border: none;
  padding: 0 2px;
  cursor: pointer;
  color: var(--s-text-muted);
  font-size: 18px;
  line-height: 1;
  display: flex;
  align-items: center;
  transition: color 0.1s;
}

.s_clear:hover { color: var(--s-text); }

.s_arrow {
  color: var(--s-text-muted);
  display: flex;
  align-items: center;
  transition: transform 0.2s;
}

.s_arrow[data-open="true"] { transform: rotate(180deg); }

.s_spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(99,102,241,0.2);
  border-top-color: var(--color-secondary);
  border-radius: 50%;
  animation: s-spin 0.6s linear infinite;
  flex-shrink: 0;
}

@keyframes s-spin {
  to { transform: rotate(360deg); }
}

.s_dropdown {
  position: absolute;
  z-index: 1000;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  background: var(--s-bg);
  border: var(--s-border);
  border-radius: var(--s-radius);
  box-shadow: var(--s-shadow);
  overflow: hidden;
  animation: s-open 0.12s ease;
}

@keyframes s-open {
  from { opacity: 0; transform: translateY(-6px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0)   scale(1); }
}

.s_listbox {
  list-style: none;
  margin: 0;
  padding: 4px 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.s_listbox::-webkit-scrollbar { width: 6px; }
.s_listbox::-webkit-scrollbar-track { background: transparent; }
.s_listbox::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.12); border-radius: 3px; }

.s_option {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  list-style: none;
}

.s_option[data-disabled="true"] {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

.s_option[data-highlighted="true"] {
  background: var(--s-bg-highlighted);
}

.s_option[data-selected="true"]:not([data-highlighted="true"]) {
  background: var(--s-bg-selected);
}

.s_option__inner {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 0 12px;
  font-size: 14px;
  color: var(--s-text);
}

.s_option[data-selected="true"] .s_option__label {
  color: var(--color-secondary);
  font-weight: 500;
}

.s_option__label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.s_check__icon {
  flex-shrink: 0;
  color: var(--color-secondary);
}

.s_checkbox {
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--s-text-muted);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.1s;
}

.s_option[data-selected="true"] .s_checkbox {
  background: var(--color-secondary);
  border-color: var(--color-secondary);
  color: #fff;
}

.s_message {
  padding: 10px 12px;
  color: var(--s-text-muted);
  font-size: 13px;
  text-align: center;
  list-style: none;
}

.s_error {
  margin: 4px 0 0;
  font-size: 12px;
  color: #ef4444;
}

.s_hint {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--s-text-muted);
}
`;

// Auto-inject styles once
// if (typeof document !== 'undefined') {
//     const STYLE_ID = 'select-component-styles';
//     if (!document.getElementById(STYLE_ID)) {
//         const style = document.createElement('style');
//         style.id = STYLE_ID;
//         style.textContent = SELECT_CSS;
//         document.head.appendChild(style);
//     }
// }

// ─── RHF Controller adapter ───────────────────────────────────────────────────
//
// Usage (single):
//   <Controller name="country" control={control}
//     render={({ field, fieldState }) => (
//       <Select
//         value={field.value}
//         onChange={field.onChange}
//         options={countryOptions}
//         label="Country"
//         error={fieldState.error?.message}
//       />
//     )}
//   />
//
// Usage (multi):
//   <Controller name="tags" control={control}
//     render={({ field, fieldState }) => (
//       <Select
//         multiple
//         value={field.value ?? []}
//         onChange={field.onChange}
//         options={tagOptions}
//         label="Tags"
//         error={fieldState.error?.message}
//       />
//     )}
//   />
//
// The component is a plain controlled component — field.value and field.onChange
// map directly. No extra wrapper needed.