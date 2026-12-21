import { PluginSlot } from "@sharkord/plugin-sdk";
import type {
  TPluginComponentsMapBySlotId,
  TPluginContextMenus,
  TPluginMenuItem,
} from "@sharkord/plugin-sdk/client";
import { t } from "../i18n";
import { callAction, errorText } from "./call-action";
import { PopoverButtons } from "./popover-buttons";
import { VoiceUserMenu } from "./voice-user-menu";

export { Background } from "./restore-mic";

export const components: TPluginComponentsMapBySlotId = {
  [PluginSlot.VOICE_USER_CARD]: [VoiceUserMenu],
  [PluginSlot.USER_POPOVER]: [PopoverButtons],
};

type TTarget = { channelId: number; userId: number };

const participant = ({ channelId, userId }: TTarget) => {
  const { ownUserId, voiceMap } = window.__SHARKORD_STORE__.getState();
  if (userId === ownUserId) return;
  return voiceMap[channelId]?.users[userId];
};

const messages = () => t(window.__SHARKORD_STORE__.getState().language);

const run = async (action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (error) {
    window.alert(errorText(error));
  }
};

// Separate actions preserve the intent of the clicked label even if another
// moderator changes the mute state while the menu is open.
const muteItem = (
  muted: boolean,
): TPluginMenuItem<PluginSlot.VOICE_PARTICIPANT_CONTEXT_MENU> => {
  const available = (target: TTarget) => participant(target)?.serverMuted === !muted;
  return {
    id: muted ? "mute" : "unmute",
    label: () => (muted ? `🔇 ${messages().mute}` : `🔈 ${messages().unmute}`),
    visible: available,
    onSelect: (target) => {
      if (!available(target)) return;
      return run(() => callAction("setMute", { userId: target.userId, muted }));
    },
  };
};

export const contextMenus: TPluginContextMenus = {
  [PluginSlot.VOICE_PARTICIPANT_CONTEXT_MENU]: [
    muteItem(true),
    muteItem(false),
    {
      id: "disconnect",
      label: () => `📵 ${messages().disconnect}`,
      visible: (target) => !!participant(target),
      onSelect: (target) => {
        if (!participant(target)) return;
        return run(() => callAction("disconnectUser", { userId: target.userId }));
      },
    },
  ],
};
