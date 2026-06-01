export const resizeImage = async (file: Blob, maxWidth: number, maxHeight: number): Promise<Blob> => {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.src = URL.createObjectURL(file);
        image.onload = () => resolve(image);
        image.onerror = reject;
    });

    const scale = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context error');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), 'image/jpeg', 0.8));
};

export const revokeObjectURL = (file: File | Blob | string) => {
    if (typeof file === 'string') URL.revokeObjectURL(file);
    else if (file instanceof Blob) URL.revokeObjectURL(URL.createObjectURL(file));
};