import {ApplicationCommandType, ContextMenuCommandBuilder, EmbedBuilder} from "discord.js";
import os from "os";
// import client from "../discordClient";

const hostInfo = {
    system: os.type(),
    release: os.release(),
    version: os.version(),
    node: os.hostname(),
    processor: os.cpus()[0].model
}

export const data: ContextMenuCommandBuilder = new ContextMenuCommandBuilder()
    .setName("OS info")
    .setType(ApplicationCommandType.User as any);


export async function execute(interaction: any) {
    // Обработка действия при выборе команды
    const orderEmbed = new EmbedBuilder()
        .setColor(0x0099FF)
        .setTitle('OS Info')
        .addFields(

            {
                name: 'Operation System',
                value: hostInfo.system
            },
            {
                name: 'Release',
                value: hostInfo.release
            },
            {
                name: 'Version',
                value: hostInfo.version
            },
            {
                name: 'Node',
                value: hostInfo.node
            },
            {
                name: 'Processor',
                value: hostInfo.processor
            }
        )
    try {
        await interaction.reply({ embeds: [orderEmbed] });

    } catch (error) {
        console.error('Ошибка при отправке сообщения:', error);
    }
}

