import {useForm} from "react-hook-form";


type OrderFormProps = {
    status: any;
    formClass: string;
    buttonClass: string;
    submitForm: any;
    title: string;
}

export const OrderForm = ({status = null, formClass, buttonClass, submitForm, title}: OrderFormProps) => {
    const {register, handleSubmit} = useForm();

    return (
        <form onSubmit={handleSubmit(submitForm)} className={formClass} action="">
            <input  {...register("contact", {
                required: {
                    value: true,
                    message: "Name is required"
                }
            })} type="text" placeholder="Контакты для связи (дс/вк/тг)"/>
            <input  {...register("project", {
                required: {
                    value: true,
                    message: "project is required"
                }
            })} type="tel" placeholder="Название проекта"/>
            <input  {...register("paymentMethod", {
                required: {
                    value: true,
                    message: "Payment method is required"
                }
            })} type="text" placeholder="Предпочтительный способ олпаты"/>
            {/*{errors.name && <p className={styles.Error}>{errors.name.message}</p>}*/}
            {/*{errors.project && <p className={styles.Error}>{errors.project.message}</p>}*/}
            {/*{errors.payMethod && <p className={styles.Error}>{errors.payMethod.message}</p>}*/}
            <button  className={buttonClass} type="submit">{title}</button>
        </form>
    )
}