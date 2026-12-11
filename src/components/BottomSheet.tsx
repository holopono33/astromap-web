import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

/** 簡易ボトムシート。iOS版`.sheet(item:)`/Android版`ModalBottomSheet`のWeb版代替。
 * 背景タップまたはEscキーで閉じる。 */
export function BottomSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(61, 46, 28, 0.35)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 100,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 640,
          maxHeight: "70vh",
          overflowY: "auto",
          background: "var(--parchment)",
          borderTop: "1px solid var(--card-border)",
          borderRadius: "16px 16px 0 0",
          padding: "20px 20px calc(20px + env(safe-area-inset-bottom, 0px))",
          boxShadow: "0 -4px 20px rgba(61,46,28,0.2)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ width: 36, height: 4, borderRadius: 2, background: "var(--card-border)", margin: "0 auto 14px" }} />
        {children}
      </div>
    </div>,
    document.body,
  );
}
