export class YouTubeTool {
    data: { url: string };

    constructor({ data }: { data: { url: string } }) {
        this.data = data || { url: '' };
    }

    static get toolbox() {
        return {
            title: 'YouTube',
            icon: '<svg width="17" height="15"><path d="M16.8 3.5s-.2-1.2-.8-1.7c-.8-.8-1.7-.8-2.1-.9C11.5 0 8.5 0 8.5 0h-.1s-3 0-5.4.1c-.5.1-1.4.1-2.2.9-.6.6-.8 1.7-.8 1.7S0 4.8 0 6.1v1.7c0 1.3.1 2.6.1 2.6s.2 1.2.8 1.7c.8.8 1.8.8 2.2.9 1.6.2 5.3.2 5.3.2s3 0 5.4-.1c.5-.1 1.4-.1 2.2-.9.6-.6.8-1.7.8-1.7s.1-1.3.1-2.6V6.1c0-1.3-.1-2.6-.1-2.6zM6.7 9.6V4.7l4.6 2.4-4.6 2.5z"/></svg>'
        };
    }

    render() {
        const wrapper = document.createElement('div');
        wrapper.classList.add('cdx-block', 'ce-paragraph');
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = 'Вставьте YouTube-ссылку...';
        input.value = this.data.url;
        input.style.width = '100%';
        input.addEventListener('input', () => {
            this.data.url = input.value;
        });

        wrapper.appendChild(input);
        return wrapper;
    }

    save() {
        return { url: this.data.url };
    }
}