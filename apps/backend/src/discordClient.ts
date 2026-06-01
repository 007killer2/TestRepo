
// const { Client, Events, GatewayIntentBits } = require('discord.js');
import {Client, Events, IntentsBitField, REST, Routes, RESTPostAPIApplicationCommandsJSONBody } from 'discord.js';
import {logger} from "@backend/app";
import {BOT_TOKEN, CLIENT_ID, GUILD_ID} from "@backend/utils/DSUtils";
import {data, execute} from "@backend/discord/getOSContextnMenu";

// const { IntentsBitField } = require('discord.js');
const client = new Client({
    intents: [
        IntentsBitField.Flags.Guilds,
        IntentsBitField.Flags.GuildMembers,
        IntentsBitField.Flags.GuildMessages,
        IntentsBitField.Flags.MessageContent,
    ]
});



client.login(BOT_TOKEN).then();
client.once(Events.ClientReady, () => {
    // console.log('Client is ready!');
    void logger.info(`Client is ready!`, "DiscordClient/init");
});



const commands: RESTPostAPIApplicationCommandsJSONBody[] = [
    data.toJSON(),
];

const rest = new REST({ version: '10' }).setToken(BOT_TOKEN);

(async () => {
    try {
        void logger.info(`Начинается регистрация команд приложения...`, "DiscordClient/init");
        await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
            body: commands,
        });

        // console.log('Команды успешно зарегистрированы!');
        void logger.info(`Команды успешно зарегистрированы!`, "DiscordClient/init");
    } catch (error) {
        // console.error('Ошибка регистрации команд:', error);
        void logger.error(`Ошибка регистрации команд: `, "DiscordClient/init", error);
    }
})();



client.on('interactionCreate', async (interaction) => {
    if (!interaction.isContextMenuCommand()) return;

    if (interaction.commandName === data.name) {
        try {
            await execute(interaction);
        } catch (error) {
            console.error('Ошибка выполнения команды:', error);
            await interaction.reply({ content: 'Произошла ошибка при выполнении команды!', ephemeral: true });
        }
    }
});


export default client;