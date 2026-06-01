import styles from './DevPage.module.scss';
import {PaletteSwitcher, ThemeSwitcher, ToggleGroup} from "@frontend/components/controls";
import {useState} from "react";
import {CustomButton} from "@frontend/components/inputs";
import {Select, SelectOption} from "@frontend/components/inputs/TestSelector/TestSelector";
import {Controller, FormProvider, useForm} from "react-hook-form";
import type {CreateUserFormValues} from "@repo/shared";
import {useGetAllUsersQuery} from "@frontend/api/API";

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



// ─── Frameworks & Technologies ────────────────────────────────────────────────

export const frameworkOptions: SelectOption[] = [
    { value: 'react',   label: 'React' },
    { value: 'vue',     label: 'Vue.js' },
    { value: 'angular', label: 'Angular' },
    { value: 'svelte',  label: 'Svelte' },
    { value: 'solid',   label: 'SolidJS' },
    { value: 'qwik',    label: 'Qwik' },
    { value: 'next',    label: 'Next.js' },
    { value: 'nuxt',    label: 'Nuxt' },
    { value: 'remix',   label: 'Remix' },
    { value: 'astro',   label: 'Astro' },
];

export const techStackOptions: SelectOption[] = [
    { value: 'typescript',       label: 'TypeScript',        group: 'Languages' },
    { value: 'javascript',       label: 'JavaScript',        group: 'Languages' },
    { value: 'graphql',          label: 'GraphQL',           group: 'API' },
    { value: 'rest',             label: 'REST',              group: 'API' },
    { value: 'trpc',             label: 'tRPC',              group: 'API' },
    { value: 'prisma',           label: 'Prisma',            group: 'Database' },
    { value: 'mongoose',         label: 'Mongoose',          group: 'Database' },
    { value: 'drizzle',          label: 'Drizzle ORM',       group: 'Database' },
    { value: 'zustand',          label: 'Zustand',           group: 'State' },
    { value: 'jotai',            label: 'Jotai',             group: 'State' },
    { value: 'redux',            label: 'Redux Toolkit',     group: 'State' },
    { value: 'rhf',              label: 'React Hook Form',   group: 'Forms' },
    { value: 'zod',              label: 'Zod',               group: 'Validation' },
    { value: 'vite',             label: 'Vite',              group: 'Tooling' },
    { value: 'vitest',           label: 'Vitest',            group: 'Tooling' },
    { value: 'playwright',       label: 'Playwright',        group: 'Tooling' },
    { value: 'tailwind',         label: 'Tailwind CSS',      group: 'Styling' },
    { value: 'css-modules',      label: 'CSS Modules',       group: 'Styling' },
];

// ─── Users ────────────────────────────────────────────────────────────────────

export interface UserOption {
    value: string;
    label: string;
    email: string;
    role: 'admin' | 'editor' | 'viewer';
    avatarUrl?: string;
}

export const userOptions: UserOption[] = [
    { value: 'usr_1', label: 'Artem Kovalev',    email: 'a.kovalev@example.com',   role: 'admin'  },
    { value: 'usr_2', label: 'Marina Ivanova',   email: 'm.ivanova@example.com',   role: 'editor' },
    { value: 'usr_3', label: 'Dmitry Sokolov',   email: 'd.sokolov@example.com',   role: 'editor' },
    { value: 'usr_4', label: 'Elena Petrova',    email: 'e.petrova@example.com',   role: 'viewer' },
    { value: 'usr_5', label: 'Ivan Sidorov',     email: 'i.sidorov@example.com',   role: 'viewer' },
    { value: 'usr_6', label: 'Natalia Kozlova',  email: 'n.kozlova@example.com',   role: 'editor' },
    { value: 'usr_7', label: 'Alexander Volkov', email: 'a.volkov@example.com',    role: 'admin'  },
    { value: 'usr_8', label: 'Olga Morozova',    email: 'o.morozova@example.com',  role: 'viewer' },
];

/** Simulates an async search over users (use as `loadOptions` prop) */
export const loadUserOptions = (
    search: string,
    _signal?: AbortSignal,
): Promise<SelectOption[]> =>
    new Promise((resolve) => {
        setTimeout(() => {
            const lower = search.toLowerCase();
            const result = userOptions
                .filter(
                    (u) =>
                        u.label.toLowerCase().includes(lower) ||
                        u.email.toLowerCase().includes(lower),
                )
                .map(({ value, label }) => ({ value, label }));
            resolve(result);
        }, 500);
    });

// ─── Countries ────────────────────────────────────────────────────────────────

export const countryOptions: SelectOption[] = [
    { value: 'ru', label: 'Russia' },
    { value: 'de', label: 'Germany' },
    { value: 'us', label: 'United States' },
    { value: 'gb', label: 'United Kingdom' },
    { value: 'fr', label: 'France' },
    { value: 'nl', label: 'Netherlands' },
    { value: 'pl', label: 'Poland' },
    { value: 'cz', label: 'Czech Republic' },
    { value: 'ua', label: 'Ukraine' },
    { value: 'by', label: 'Belarus' },
    { value: 'kz', label: 'Kazakhstan' },
    { value: 'am', label: 'Armenia' },
    { value: 'ge', label: 'Georgia' },
    { value: 'es', label: 'Spain' },
    { value: 'it', label: 'Italy' },
    { value: 'pt', label: 'Portugal' },
    { value: 'se', label: 'Sweden' },
    { value: 'no', label: 'Norway' },
    { value: 'fi', label: 'Finland' },
    { value: 'jp', label: 'Japan' },
];

// ─── Roles & Permissions ──────────────────────────────────────────────────────

export const roleOptions: SelectOption[] = [
    { value: 'admin',  label: 'Admin'  },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' },
    { value: 'guest',  label: 'Guest', disabled: true },
];

export const permissionOptions: SelectOption[] = [
    { value: 'resources.read',   label: 'View resources',    group: 'Resources' },
    { value: 'resources.create', label: 'Upload resources',  group: 'Resources' },
    { value: 'resources.edit',   label: 'Edit resources',    group: 'Resources' },
    { value: 'resources.delete', label: 'Delete resources',  group: 'Resources' },
    { value: 'users.read',       label: 'View users',        group: 'Users' },
    { value: 'users.invite',     label: 'Invite users',      group: 'Users' },
    { value: 'users.ban',        label: 'Ban users',         group: 'Users' },
    { value: 'admin.panel',      label: 'Access admin panel', group: 'Admin' },
    { value: 'admin.logs',       label: 'View audit logs',   group: 'Admin' },
];

// ─── Minecraft-specific ───────────────────────────────────────────────────────

export const resourceTypeOptions: SelectOption[] = [
    { value: 'mod',        label: 'Mod' },
    { value: 'plugin',     label: 'Plugin' },
    { value: 'map',        label: 'Map' },
    { value: 'resourcepack', label: 'Resource Pack' },
    { value: 'datapack',   label: 'Data Pack' },
    { value: 'shader',     label: 'Shader' },
    { value: 'modpack',    label: 'Modpack' },
];

export const mcVersionOptions: SelectOption[] = [
    { value: '1.21.4', label: '1.21.4 (latest)' },
    { value: '1.21.1', label: '1.21.1' },
    { value: '1.20.6', label: '1.20.6' },
    { value: '1.20.4', label: '1.20.4' },
    { value: '1.20.1', label: '1.20.1' },
    { value: '1.19.4', label: '1.19.4' },
    { value: '1.18.2', label: '1.18.2' },
    { value: '1.17.1', label: '1.17.1' },
    { value: '1.16.5', label: '1.16.5' },
    { value: '1.12.2', label: '1.12.2 (legacy)' },
    { value: '1.8.9',  label: '1.8.9  (legacy)' },
];

export const loaderOptions: SelectOption[] = [
    { value: 'fabric',   label: 'Fabric'   },
    { value: 'forge',    label: 'Forge'    },
    { value: 'neoforge', label: 'NeoForge' },
    { value: 'quilt',    label: 'Quilt'    },
    { value: 'paper',    label: 'Paper'    },
    { value: 'spigot',   label: 'Spigot'   },
    { value: 'bukkit',   label: 'Bukkit', disabled: true },
    { value: 'vanilla',  label: 'Vanilla'  },
];

export const categoryTagOptions: SelectOption[] = [
    { value: 'adventure',    label: 'Adventure',     group: 'Gameplay' },
    { value: 'magic',        label: 'Magic',         group: 'Gameplay' },
    { value: 'tech',         label: 'Technology',    group: 'Gameplay' },
    { value: 'farming',      label: 'Farming',       group: 'Gameplay' },
    { value: 'combat',       label: 'Combat',        group: 'Gameplay' },
    { value: 'exploration',  label: 'Exploration',   group: 'Gameplay' },
    { value: 'performance',  label: 'Performance',   group: 'Utility' },
    { value: 'optimization', label: 'Optimization',  group: 'Utility' },
    { value: 'library',      label: 'Library / API', group: 'Utility' },
    { value: 'worldgen',     label: 'World Gen',     group: 'World' },
    { value: 'biomes',       label: 'Biomes',        group: 'World' },
    { value: 'structures',   label: 'Structures',    group: 'World' },
    { value: 'pvp',          label: 'PvP',           group: 'Multiplayer' },
    { value: 'economy',      label: 'Economy',       group: 'Multiplayer' },
    { value: 'minigames',    label: 'Minigames',     group: 'Multiplayer' },
];

// ─── Numeric value example ────────────────────────────────────────────────────

export const pageSizeOptions: SelectOption<number> = [
    { value: 10,  label: '10 per page'  },
    { value: 25,  label: '25 per page'  },
    { value: 50,  label: '50 per page'  },
    { value: 100, label: '100 per page' },
] as unknown as SelectOption<number>;

// Typed correctly:
export const pageSizeOptionsList: SelectOption<number>[] = [
    { value: 10,  label: '10 per page'  },
    { value: 25,  label: '25 per page'  },
    { value: 50,  label: '50 per page'  },
    { value: 100, label: '100 per page' },
];

// ─── Sort options ─────────────────────────────────────────────────────────────

export type SortKey = 'newest' | 'oldest' | 'popular' | 'downloads' | 'name_asc' | 'name_desc';

export const sortOptions: SelectOption<SortKey>[] = [
    { value: 'newest',    label: 'Newest first'     },
    { value: 'oldest',    label: 'Oldest first'     },
    { value: 'popular',   label: 'Most popular'     },
    { value: 'downloads', label: 'Most downloaded'  },
    { value: 'name_asc',  label: 'Name A → Z'       },
    { value: 'name_desc', label: 'Name Z → A'       },
];

// ─── Large dataset generator (for virtual scroll testing) ─────────────────────

export function generateLargeOptions(count = 10_000): SelectOption[] {
    return Array.from({ length: count }, (_, i) => ({
        value: `item_${i + 1}`,
        label: `Item #${String(i + 1).padStart(5, '0')}`,
    }));
}


const FRAMEWORKS = [
    {value:'react',label:'React'},{value:'vue',label:'Vue.js'},{value:'angular',label:'Angular'},
    {value:'svelte',label:'Svelte'},{value:'solid',label:'SolidJS'},{value:'qwik',label:'Qwik'},
    {value:'next',label:'Next.js'},{value:'nuxt',label:'Nuxt'},{value:'remix',label:'Remix'},
    {value:'astro',label:'Astro'},{value:'gatsby',label:'Gatsby'},{value:'preact',label:'Preact'},
];
const TECH = [
    {value:'ts',label:'TypeScript'},{value:'gql',label:'GraphQL'},{value:'prisma',label:'Prisma'},
    {value:'trpc',label:'tRPC'},{value:'zustand',label:'Zustand'},{value:'jotai',label:'Jotai'},
    {value:'rhf',label:'React Hook Form'},{value:'zod',label:'Zod'},{value:'vite',label:'Vite'},
    {value:'vitest',label:'Vitest'},{value:'playwright',label:'Playwright'},{value:'tailwind',label:'Tailwind CSS'},
];
const USERS = [
    'Artem Kovalev','Marina Ivanova','Dmitry Sokolov','Elena Petrova',
    'Ivan Sidorov','Natalia Kozlova','Alexander Volkov','Olga Morozova',
    'Sergei Popov','Tatiana Novikova','Andrei Lebedev','Irina Fedorova',
    'Pavel Mikhailov','Yulia Sokolova','Mikhail Alekseev','Anna Stepanova',
];
export const DevPage = () => {
    const [loaders, setLoaders] = useState<string[]>([]);
    const methods = useForm<any>({
        mode: "onChange",
        defaultValues: {
            // username: "",
            // role: "user",
            // password: "",
            // // avatar: null,
            // // mods: [],
            // // links: []
        }
    });
    const { control, handleSubmit,  formState: {isValid}} = methods;
    const {data: usersData} = useGetAllUsersQuery({});

    return (
        <main>
            <h1>Dev</h1>
            <div className={styles.profile_meta}>
                <div className={styles.meta_item}>
                    <span>Theme</span>
                    <ThemeSwitcher/>
                </div>

                <div className={styles.meta_item}>
                    <span>Palette</span>
                    <PaletteSwitcher/>
                </div>

                <div className={styles.meta_item}>
                    <span>Palette</span>
                    <div className={styles.meta_container}>
                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={'secondary'} title={"Secondary"}/>
                            <CustomButton buttonType={'secondary'} disabled title={"Secondary"}/>
                        </div>
                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={'primary'} title={"Primary"}/>
                            <CustomButton buttonType={'primary'} disabled title={"Primary"}/>
                        </div>

                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={"success"} title={"Success"}/>
                            <CustomButton buttonType={"success"} disabled title={"Success"}/>
                        </div>

                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={'danger'} title={"Danger"}/>
                            <CustomButton buttonType={'danger'} disabled title={"Danger"}/>
                        </div>

                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={'warning'} title={"Warning"}/>
                            <CustomButton buttonType={'warning'} disabled title={"Warning"}/>
                        </div>

                        <div className={styles.meta_subitem}>
                            <CustomButton buttonType={'transparent'} title={"Transparent"}/>
                            <CustomButton buttonType={'transparent'} disabled title={"Transparent"}/>
                        </div>
                    </div>
                </div>

                <div className={styles.meta_item}>
                    <FormProvider {...methods}>
                        <Controller name="tags" control={control}
                                    render={({field, fieldState}) => (
                                        <Select
                                            multiple
                                            value={field.value ?? []}
                                            onChange={field.onChange}
                                            options={FRAMEWORKS}
                                            label="Tags"
                                            error={fieldState.error?.message}
                                        />
                                    )}
                        />

                        <Controller name="sort" control={control}
                                    render={({field}) => (
                                        <Select<SortKey> value={field.value} onChange={field.onChange}
                                                         options={sortOptions}/>
                                    )}
                        />


                        <div>
                            <Controller name="users" control={control}
                                        render={({field, fieldState}) => (
                                            <Select
                                                multiple
                                                value={field.value ?? []}
                                                searchable

                                                onChange={field.onChange}
                                                options={usersData?.items?.map((el) => {
                                                    return {
                                                        label: el.username,
                                                        value: el.id
                                                    }
                                                })} error={fieldState.error?.message}/>
                                        )}
                            />
                        </div>
                    </FormProvider>
                </div>

                <div className={styles.meta_item}>
                    <span>Toggle Group</span>
                    <ToggleGroup
                        options={[
                            {label: 'Forge', value: 'forge'},
                            {label: 'Fabric', value: 'fabric'},
                            {label: 'Quilt', value: 'quilt'},
                            {label: 'Neo Forge', value: 'neoforge'},
                            {label: 'Rift', value: 'rift'},
                        ]}
                        value={loaders}
                        onChange={setLoaders}
                    />
                </div>
            </div>
        </main>
    );
};