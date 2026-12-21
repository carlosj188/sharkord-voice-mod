import { useStoreSelector } from "@sharkord/plugin-sdk/client";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { findCard } from "./dom";
import { ModerationItems } from "./moderation-items";

type TProps = { channelId: number; userId: number };
type TPoint = { x: number; y: number };

/** our own menu, for the call screen card, where the host has none */
const FloatingMenu = ({
  x,
  y,
  userId,
  channelId,
  onClose,
}: TPoint & TProps & { onClose: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e.type === "mousedown" && ref.current?.contains(e.target as Node)) return;
      onClose();
    };

    document.addEventListener("mousedown", close, true);
    document.addEventListener("keydown", close, true);
    window.addEventListener("blur", onClose);
    return () => {
      document.removeEventListener("mousedown", close, true);
      document.removeEventListener("keydown", close, true);
      window.removeEventListener("blur", onClose);
    };
  }, [onClose]);

  return createPortal(
    <div
      ref={ref}
      className="bg-popover text-popover-foreground border border-border rounded-md shadow-md p-1"
      style={{
        position: "fixed",
        left: Math.min(x, window.innerWidth - 240),
        top: Math.min(y, window.innerHeight - 120),
        zIndex: 9999,
        minWidth: 220,
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <ModerationItems userId={userId} channelId={channelId} onDone={onClose} />
    </div>,
    document.body,
  );
};

// The sidebar uses the SDK context menu. Only cards need a floating menu.
const VoiceUserMenu = memo(({ channelId, userId }: TProps) => {
  const ownUserId = useStoreSelector((state) => state.ownUserId);
  const anchor = useRef<HTMLSpanElement>(null);
  const [floating, setFloating] = useState<TPoint | null>(null);
  const isSelf = userId === ownUserId;

  useEffect(() => {
    if (isSelf) return;

    const card = findCard(anchor.current);
    if (!card) return;

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setFloating({ x: e.clientX, y: e.clientY });
    };

    card.addEventListener("contextmenu", onContextMenu);
    return () => card.removeEventListener("contextmenu", onContextMenu);
  }, [isSelf]);

  const closeFloating = useCallback(() => setFloating(null), []);

  return (
    <span ref={anchor} style={{ display: "none" }}>
      {!isSelf && floating && (
        <FloatingMenu
          {...floating}
          userId={userId}
          channelId={channelId}
          onClose={closeFloating}
        />
      )}
    </span>
  );
});

export { VoiceUserMenu };
