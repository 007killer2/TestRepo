import React, {createContext, useContext, useState, type ReactNode, useEffect, type JSX, useCallback} from "react";
import { createPortal } from "react-dom";
import {toast} from "react-toastify";
import {BaseResourceDto, ContentDto, ResourceDto, UserDto} from "@repo/shared";
import {
    ConfirmModal,
    CreateContentModal,
    CreateResourceModal,
    CreateUserModal, DeleteContentModal, DeleteModModal, DeleteResourceModal,
    DeleteUserModal,
    EditUserModal, ModalComponent, SelectModal, ViewContentModal, ViewModModal, ViewResourceModal,
    ViewUserModal
} from "@frontend/components/modals";

export type ModalPayloadMap = {
    createUser: {};
    viewUser: { userId: string };
    editUser: { user: UserDto };
    deleteUser: {
        userInfo:  {
            id: string;
            username: string;
            role: string;
            mods: {
                modId: string;
            }[]
        }
    };


    createResource: { userId: string };
    viewResource: { resourceId: string };
    deleteResource: {
        resourceInfo: {
            id: string;
            slug: string;
            name: string;
            contents: {
                title: string;
            }[]
        }
    };
    viewMod: { modId: string };
    editMod: { mod: BaseResourceDto };
    deleteMod: {
        modInfo: {
            id: string;
            modId: string;
            modName: string;
            contents: {
                title: string;
            }[]
        }
    };

    createContent: {resources: ResourceDto[], useLocalMods: boolean};
    viewContent: { contentId: string };
    editContent: { content: ContentDto };
    deleteContent: { contentInfo: { id: string; title: string; modId: string } };

    otherModal: {title: string, size?: "sm" | "md" | "lg", content: ReactNode};
    confirmDeleteModal: {
        title?: string;
        message: string | React.ReactNode;
        onConfirm: () => void;
        onCancel: () => void;
        confirmText?: string;
        cancelText?: string;
    };
    selectModal: {
        selectData: any;
        selectedValue: string[];
        // setSelectedValue: React.Dispatch<React.SetStateAction<string[]>>;
        confirmSelected: (selectValues: string[]) => void;
        closeModal: () => void;
    };
};

export type OpenModalArgs =
    { [K in keyof ModalPayloadMap]: { type: K; payload: ModalPayloadMap[K] } }[keyof ModalPayloadMap];

export type ModalContextType = {
    openModal: <T extends keyof ModalPayloadMap>(
        type: T,
        payload: ModalPayloadMap[T]
    ) => void;
    closeModal: (count?: number) => void;
};
export const ModalContext = createContext<ModalContextType | null>(null);

export const ModalProvider = ({ children }: { children: ReactNode }) => {
    const [stack, setStack] = useState<OpenModalArgs[]>([]);

    const openModal = useCallback(<T extends keyof ModalPayloadMap>(type: T, payload: ModalPayloadMap[T]) => {
        // console.log("call openModal...")
        setStack(prev => {
            if (prev.length >= 10) {
                toast.warning("Достигнута максимальная вложенность модалок", { autoClose: 3000 });
                return prev;
            }
            return [...prev, { type, payload } as OpenModalArgs];
        });
    }, []);



    const closeModal = useCallback((arg?: number | React.SyntheticEvent) => {
        const count = typeof arg === "number" ? arg : 1;

        setStack(prev => prev.slice(0, -count));
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && stack.length > 0) {
                closeModal();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [stack]);

    // useBodyScrollLock(stack.length > 0);

    useEffect(() => {
        if (stack.length > 0) {
            const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.overflow = "hidden";
            document.body.style.paddingRight = `${scrollBarWidth}px`;
        } else {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        }
        return () => {
            document.body.style.overflow = "";
            document.body.style.paddingRight = "";
        };
    }, [stack]);


    const renderModal = (modal: OpenModalArgs, closeModal: () => void): JSX.Element => {
        switch (modal.type) {
            case "createUser":
                return <CreateUserModal onClose={closeModal} />
            case "viewUser":
                return <ViewUserModal userId={modal.payload.userId} onClose={closeModal} />;
            case "editUser":
                return <EditUserModal user={modal.payload.user} onClose={closeModal} />;
            case "deleteUser":
                return <DeleteUserModal userInfo={modal.payload.userInfo} closeModal={closeModal} />
            case "createResource":
                return <CreateResourceModal onClose={closeModal} userInfo={modal.payload} />
            case "viewMod":
                return <ViewModModal modId={modal.payload.modId} onClose={closeModal} />;
            // case "editMod":
            //     return <EditModModal mod={modal.payload.mod} onClose={closeModal} />;
            case "deleteMod":
                return <DeleteModModal modInfo={modal.payload.modInfo} closeModal={closeModal} />
            case "deleteResource":
                return <DeleteResourceModal resourceInfo={modal.payload.resourceInfo} closeModal={closeModal} />

            case "viewResource":
                return <ViewResourceModal resourceId={modal.payload.resourceId} onClose={closeModal} />;
            case "createContent":
                return <CreateContentModal onClose={closeModal} mods={modal.payload.resources} useLocalMods={modal.payload.useLocalMods} />
            case "viewContent":
                // <ViewContentModal modId={modal.payload.modId} onClose={closeModal} />;
                return <ViewContentModal contentId={modal.payload.contentId} onClose={closeModal}/>;
            case "editContent":
                return <ModalComponent title="Edit Content" onClose={closeModal}>
                    <div>
                        <h3>Edit content modal</h3>
                    </div>
                </ModalComponent>;
            case "deleteContent":
                return <DeleteContentModal closeModal={closeModal} contentInfo={modal.payload.contentInfo} />
            case "otherModal":
                return (
                    <ModalComponent size={modal.payload.size ?? "lg"} title={modal.payload.title} onClose={closeModal}>
                        {modal.payload.content}
                    </ModalComponent>
                );
            case "confirmDeleteModal":
                return (
                    <ConfirmModal
                        title={modal.payload.title}
                        message={modal.payload.message}
                        confirmText={modal.payload.confirmText}
                        cancelText={modal.payload.cancelText}
                        onConfirm={modal.payload.onConfirm}
                        onCancel={modal.payload.onCancel}
                    />
                )
            case "selectModal":
                return (
                    <SelectModal
                        selectData={modal.payload.selectData}
                        selectedValue={modal.payload.selectedValue}
                        // confirmSelected: (selectValues: string[]) => void;
                        confirmSelected={modal.payload.confirmSelected}
                        closeModal={modal.payload.closeModal}
                    />
                )
            default:
                return (
                   <></>
                );
        }
    };


    return (
        <ModalContext.Provider value={{ openModal, closeModal }}>
            {children}
            {createPortal(
                <div>
                    {stack.map((modal, i) => (
                        <div key={i} style={{ zIndex: 1000 + i,  position: "fixed",
                            top: "0",
                            left: "0",
                            transform: "translate(-50%, -50%)" }}>
                            {renderModal(modal, closeModal)}
                        </div>
                    ))}
                </div>,
                document.getElementById("modal-root")!
            )}
        </ModalContext.Provider>
    );
};

export const useModal = () => {
    const ctx = useContext(ModalContext);
    if (!ctx) {
        console.warn("useModal used outside ModalProvider (probably HMR)");
        return {
            openModal: () => {},
            closeModal: () => {},
        } as ModalContextType;
    }
    return ctx;
};
