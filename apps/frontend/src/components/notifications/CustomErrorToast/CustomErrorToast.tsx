

export const CustomErrorToast = ({ title, message }: { title: string; message: string }) => (
    <div>
        <strong>{title}</strong>
        <div>{message}</div>
    </div>
);