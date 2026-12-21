import { useStoreSelector } from "@sharkord/plugin-sdk/client";
import { t } from "../i18n";

const useMessages = () => useStoreSelector((state) => t(state.language));

export { useMessages };
