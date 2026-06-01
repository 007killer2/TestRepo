import styles from './ToggleGroup.module.scss';

type ToggleGroupProps<T extends string> = {
    options: { label: string; value: T }[];
    value: T[];
    onChange: (value: T[]) => void;
};


export const ToggleGroup = <T extends string>({ options, value, onChange }: ToggleGroupProps<T>) => {
    const toggle = (val: T) => {
        onChange(
            value.includes(val)
                ? value.filter(v => v !== val)
                : [...value, val]
        );
    };

    return (
        <div className={styles.toggleGroup}>
            {options.map(opt => (
                <button
                    key={opt.value}
                    type="button"
                    className={`${styles.chip} ${value.includes(opt.value) ? styles.active : ''}`}
                    onClick={() => toggle(opt.value)}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
};