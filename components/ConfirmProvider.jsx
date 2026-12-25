"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";

const ConfirmContext = createContext(() => Promise.resolve(false));
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const dialog = useRef(null);
  const resolver = useRef(null);
  const [message, setMessage] = useState("");

  const confirm = useCallback((text) => {
    setMessage(text);
    dialog.current?.showModal();
    return new Promise((resolve) => { resolver.current = resolve; });
  }, []);

  const finish = (answer) => {
    const resolve = resolver.current;
    resolver.current = null;
    dialog.current?.close();
    resolve?.(answer);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog ref={dialog} className="modal" onClose={() => { if (resolver.current) finish(false); }}>
        <div className="modal-box">
          <h3 className="font-bold text-lg">Confirm action</h3>
          <p className="py-4">{message}</p>
          <div className="modal-action">
            <button className="btn" onClick={() => finish(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => finish(true)}>Confirm</button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop"><button aria-label="Close">close</button></form>
      </dialog>
    </ConfirmContext.Provider>
  );
}
