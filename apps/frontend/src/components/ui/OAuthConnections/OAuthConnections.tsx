import styles from "./OAuthConnections.module.scss";
import {FullPrivateUserDto} from "@repo/shared";
import {useUnlinkProviderMutation} from "@frontend/api/API";
import React, {JSX} from "react";
import {
    AppleIcon,
    DiscordIcon,
    GithubIcon,
    GoogleIcon,
    SteamIcon,
    TelegramIcon,
    VKIcon, WebsiteIcon
} from "@frontend/components/icons";
import {CustomButton} from "@frontend/components/inputs";


const OAUTH_PROVIDERS = [
    { provider: 'google',   title: 'Google'   },
    { provider: 'github',   title: 'GitHub'   },
    { provider: 'discord',  title: 'Discord'  },
    { provider: 'steam',    title: 'Steam'    },
    { provider: 'apple',    title: 'Apple'    },
    { provider: 'vk',       title: 'VK'       },
    { provider: 'telegram', title: 'Telegram' },
] as const;

const ICON_MAP: Record<string, JSX.Element> = {
    google:   <GoogleIcon   width={'18'} height={'18'} />,
    github:   <GithubIcon   width={'18'} height={'18'} />,
    discord:  <DiscordIcon  width={'18'} height={'18'} />,
    steam:    <SteamIcon    width={'18'} height={'18'} />,
    apple:    <AppleIcon    width={'18'} height={'18'} />,
    vk:       <VKIcon       width={'18'} height={'18'} />,
    telegram: <TelegramIcon width={'18'} height={'18'} />,
};

type Props = {
    user: FullPrivateUserDto;
};

export const OAuthConnections = ({ user }: Props) => {
    const connectedMap = new Map(
        user.oauth.map(item => [item.provider, item])
    );

    const [unlinkProvider, { isLoading, originalArgs: unlinkingProvider }] =
        useUnlinkProviderMutation();

    const handleConnect = (provider: string) => {
        window.location.href = `/api/auth/oauth/${provider}/connect`;
    };


    const handleUnlink = async (provider: string) => {
        await unlinkProvider(provider).unwrap();
    };

    return (
        <section className={styles.root}>
            {/*<p className={styles.label}>Connected accounts</p>*/}
            <header className={styles.header}>
                <h6>Connected accounts</h6>

            </header>

            <ul className={styles.list}>
                {OAUTH_PROVIDERS.map(({provider, title}) => {
                    const connected = connectedMap.has(provider);
                    const linkedEntry = connectedMap.get(provider);
                    const isUnlinking = isLoading && unlinkingProvider === provider;

                    return (
                        <li key={provider} className={styles.row}>

              <span className={`${styles.icon} ${styles[`icon_${provider}`]}`}>
                {ICON_MAP[provider]}
              </span>

                            <div className={styles.info}>
                                <span className={styles.name}>{title}</span>
                                <span className={styles.sub}>
                  {connected ? (linkedEntry?.email ?? 'Connected') : 'Not connected'}
                </span>
                            </div>

                            <span className={`${styles.badge} ${connected ? styles.badge_on : styles.badge_off}`}>
                <span className={styles.dot}/>
                                {connected ? 'Connected' : '—'}
              </span>

                            {connected ? (
                                <CustomButton
                                    className={`${styles.btn} ${styles.btn_danger}`}
                                    onClick={() => handleUnlink(provider)}
                                    disabled={isUnlinking}
                                >
                                    {isUnlinking ? 'Disconnecting…' : 'Disconnect'}
                                </CustomButton>
                            ) : (
                                <CustomButton
                                    // className={styles.btn}
                                    onClick={() => handleConnect(provider)}
                                >
                                    Connect
                                </CustomButton>
                            )}

                        </li>
                    );
                })}
            </ul>
        </section>
    );
};