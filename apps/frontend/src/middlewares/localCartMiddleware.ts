
//TODO: Replace 'any'
export const localCartMiddleware = (store: any) => (next: any) => (action: any) => {
    const result = next(action);
    const { cartReducer } = store.getState();
    localStorage.setItem('cartProducts', JSON.stringify(cartReducer?.cartProducts ?? []));
    return result;
}