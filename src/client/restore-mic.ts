import {
  useStoreSelector,
  useToast,
  useVoiceControls,
  type TPluginBackground,
} from "@sharkord/plugin-sdk/client";
import { useEffect, useRef } from "react";
import { useMessages } from "./lang";

// SDK v3 requires a user gesture to open a microphone. Offer the local user
// a button only when their mic was on in this call before the server mute.
export const Background: TPluginBackground = () => {
  const channelId = useStoreSelector((state) => state.currentVoiceChannelId);
  const { serverMuted, micMuted, soundMuted } = useStoreSelector(
    (state) => state.ownVoiceState,
  );
  const previous = useRef({ channelId, serverMuted, micWasOn: false });
  const { setMicMuted } = useVoiceControls();
  const toast = useToast();
  const msg = useMessages();

  useEffect(() => {
    const last = previous.current;
    const sameCall = channelId !== undefined && last.channelId === channelId;
    // Sharkord sets micMuted and serverMuted together. Keep the last local
    // choice until the server releases the mute or the user changes calls.
    previous.current = {
      channelId,
      serverMuted,
      micWasOn: serverMuted ? sameCall && last.micWasOn : !micMuted,
    };
    if (!sameCall || !last.serverMuted || !last.micWasOn || serverMuted) return;
    if (!micMuted || soundMuted) return;

    const id = toast.info(msg.muteLifted, {
      duration: 10_000,
      action: {
        label: msg.enableMic,
        onClick: async () => {
          const state = window.__SHARKORD_STORE__.getState();
          if (state.currentVoiceChannelId !== channelId || state.ownVoiceState.serverMuted) {
            return;
          }
          if (!(await setMicMuted(false))) toast.info(msg.micUnavailable);
        },
      },
    });

    return () => {
      if (id) toast.dismiss(id);
    };
  }, [channelId, serverMuted, micMuted, soundMuted, msg, toast, setMicMuted]);

  return null;
};
