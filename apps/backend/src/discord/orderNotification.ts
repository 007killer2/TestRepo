import {Channel, ChannelType, EmbedBuilder} from "discord.js";
import client from "../discordClient";
import {CHANNEL_ID} from "@backend/utils/DSUtils";
import {logger} from "@backend/app";

async function sendOrderNotification(order: any) {
    const channelId = CHANNEL_ID;

    // Разбиваем список товаров на части, чтобы каждый блок содержал не более 15 товаров
    const chunkSize = 15;
    const itemChunks = [];
    for (let i = 0; i < order.items.length; i += chunkSize) {
        const chunk = order.items.slice(i, i + chunkSize);
        itemChunks.push(chunk);
    }

    // Создаем Embed-сообщение
    const orderEmbed = new EmbedBuilder()
        .setColor(0x0099FF)
        .setTitle('Новый заказ')
        .addFields(
            ...itemChunks.map((chunk, index) => ({
                name: `Список товаров (часть ${index + 1})`,
                value: chunk.map((item: { title: any; id: any; }) => `- [${item?.title}](http://localhost:3000/products/${item?.id})`).join('\n')
            })),
            {
                name: 'Всего товаров',
                value: `${order.items.length}`
            },
            {
                name: 'Итоговая цена',
                value: `${order?.totalPrice}€`
            },
            {
                name: 'Контакт',
                value: order?.contact
            },
            {
                name: 'Способ оплаты',
                value: order?.paymentMethod
            }
        )
        .setTimestamp();

    try {
        const channel: Channel | null = await client.channels.fetch(channelId);
        if (channel?.type === ChannelType.GuildText) {
            await channel.send({ embeds: [orderEmbed] });
            // console.log('Сообщение о заказе успешно отправлено');
            void logger.info(`Сообщение о заказе успешно отправлено!`, "OrderNotification/SendOrderNotification");
        }

    } catch (error) {
        // console.error('Ошибка при отправке сообщения:', error);
        void logger.error(`Ошибка при отправке сообщения:`, "OrderNotification/SendOrderNotification", error);
    }
}

export default sendOrderNotification;