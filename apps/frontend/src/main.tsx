import './index.css'
import {createRoot} from 'react-dom/client'
import {BrowserRouter} from "react-router-dom";
import {Provider} from "react-redux";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import adtStore from "@frontend/store/adtStore";
import App from "@frontend/App";
// import {ConsoleProvider} from "@frontend/context/ConsoleContext";
import {CurrencyProvider, ModalProvider, ThemeProvider} from "@frontend/context";

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
        <Provider store={adtStore}>
            <QueryClientProvider client={queryClient}>
                {/*<ConsoleProvider>*/}
                <ThemeProvider>
                    <CurrencyProvider>
                        <ModalProvider>
                            <App/>
                        </ModalProvider>
                    </CurrencyProvider>
                </ThemeProvider>
                {/*</ConsoleProvider>*/}
            </QueryClientProvider>
        </Provider>
    </BrowserRouter>
)
