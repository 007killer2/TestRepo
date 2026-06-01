import {createContext, type FC, useContext, useState} from "react";
import {ConsoleContextType, ConsoleProviderProps} from "@frontend/context/types";

export const ConsoleContext = createContext<ConsoleContextType | undefined>(undefined);

export const ConsoleProvider: FC<ConsoleProviderProps> = ({ children  }) => {
    const [enableConsole, setConsole] = useState<string>(localStorage.getItem("enableConsole") || "false"); // Значение по умолчанию

    return (
        <ConsoleContext.Provider value={{enableConsole, setConsole}}>
            {children}
        </ConsoleContext.Provider>
    )
};

export const useConsole = () => {
    const context = useContext(ConsoleContext);
    if (!context) {
        throw new Error('useConsole must be used within a ConsoleProvider');
    }
    return context;
};