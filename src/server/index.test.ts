import { describe, expect, mock, test } from "bun:test";
import {
  ChannelType,
  Permission,
  PluginSlot,
  type PluginContext,
  type TExecutionContext,
  type TPluginSlotRequirements,
} from "@sharkord/plugin-sdk";
import { t } from "../i18n";
import type { TPlugin } from "../types";
import { onLoad } from "./index";

type TContext = PluginContext<TPlugin>;
type TAction = Parameters<TContext["actions"]["register"]>[0];
type TCommand = Parameters<TContext["commands"]["register"]>[0];

const moderator = { userId: 1, locale: "en" } as TExecutionContext;
const setup = async () => {
  const actions = new Map<string, TAction>();
  const commands = new Map<string, TCommand>();
  const disconnect = mock(async (_userId: number) => {});
  const setServerMute = mock(async (_userId: number, _muted: boolean) => {});
  let slots: TPluginSlotRequirements = {};

  await onLoad({
    actions: { register: (action: TAction) => actions.set(action.name, action) },
    commands: { register: (cmd: TCommand) => commands.set(cmd.name, cmd) },
    ui: {
      enable: (requirements: TPluginSlotRequirements) => {
        slots = requirements;
      },
    },
    logger: { log: () => {} },
    channels: { list: async () => [{ id: 9, type: ChannelType.VOICE }] },
    users: {
      list: async () => [
        { id: 2, name: "Ana" },
        { id: 3, name: "Andre" },
      ],
    },
    voice: {
      disconnect,
      setServerMute,
      getState: () => ({ users: [{ userId: 2, state: { serverMuted: false } }] }),
    },
  } as unknown as TContext);

  const call = async (name: keyof TPlugin["actions"], payload: unknown) => {
    const action = actions.get(name)!;
    return action.executes(moderator, await action.validate!(payload));
  };
  return { actions, commands, slots, disconnect, setServerMute, call };
};

describe("SDK v3 moderation", () => {
  test("requires Move members for all commands, actions and moderation UI", async () => {
    const { actions, commands, slots } = await setup();
    expect(actions.size).toBe(3);
    expect(commands.size).toBe(6);
    for (const entry of [...actions.values(), ...commands.values()]) {
      expect(entry.requiresNativePermission).toBe(Permission.MOVE_MEMBERS);
    }
    for (const cmd of commands.values()) expect(cmd.ephemeral).toBe(true);
    expect(slots).toEqual({
      [PluginSlot.VOICE_PARTICIPANT_CONTEXT_MENU]: Permission.MOVE_MEMBERS,
      [PluginSlot.VOICE_USER_CARD]: Permission.MOVE_MEMBERS,
      [PluginSlot.USER_POPOVER]: Permission.MOVE_MEMBERS,
    });
  });

  test("rejects malformed actions and self-moderation before changing voice", async () => {
    const { call, disconnect, setServerMute } = await setup();
    for (const userId of [null, -1, 0, 2.5, "2", Number.MAX_SAFE_INTEGER + 1]) {
      await expect(call("disconnectUser", { userId })).rejects.toThrow();
    }
    await expect(call("voiceState", { userId: 2, channelId: -1 })).rejects.toThrow();
    await expect(call("setMute", { userId: 2, muted: "false" })).rejects.toThrow();
    await expect(call("setMute", { userId: 1, muted: true })).rejects.toThrow(
      t("en").selfMute,
    );
    await expect(call("disconnectUser", { userId: 1 })).rejects.toThrow(
      t("en").selfDisconnect,
    );
    expect(disconnect).not.toHaveBeenCalled();
    expect(setServerMute).not.toHaveBeenCalled();
  });

  test("resolves voice state and applies the requested mute and disconnect", async () => {
    const { call, disconnect, setServerMute } = await setup();
    expect(await call("voiceState", { userId: 2 })).toEqual({
      channelId: 9,
      serverMuted: false,
    });
    expect(await call("voiceState", { userId: 3, channelId: 9 })).toBeNull();
    await call("setMute", { userId: 2, muted: true });
    await call("setMute", { userId: 2, muted: false });
    await call("disconnectUser", { userId: 2 });
    expect(setServerMute.mock.calls).toEqual([
      [2, true],
      [2, false],
    ]);
    expect(disconnect.mock.calls).toEqual([[2]]);
  });

  test("both command languages resolve unique names and reject ambiguous or absent targets", async () => {
    const { commands, setServerMute, disconnect } = await setup();
    const pt = { ...moderator, locale: "pt-BR" };
    expect(await commands.get("mute")!.executes(moderator, { user: "@ana" })).toBe(
      t("en").muted("Ana"),
    );
    expect(await commands.get("desmutar")!.executes(pt, { user: "ANA" })).toBe(
      t("pt").unmuted("Ana"),
    );
    expect(setServerMute.mock.calls).toEqual([
      [2, true],
      [2, false],
    ]);
    const command = commands.get("disconnect")!;
    await expect(command.executes(moderator, { user: "An" })).rejects.toThrow(
      t("en").ambiguous("An", "Ana, Andre"),
    );
    await expect(command.executes(moderator, { user: "And" })).rejects.toThrow(
      t("en").notInVoice("Andre"),
    );
    expect(disconnect).not.toHaveBeenCalled();
    await command.executes(moderator, { user: "Ana" });
    expect(disconnect.mock.calls).toEqual([[2]]);
  });
});
