// Only the call screen card still needs a DOM anchor in SDK v3.
const findCard = (el: Element | null) =>
  el?.closest<HTMLElement>('[class*="group/voice-user-card"]') ?? null;

/** same look as the host's menu items (they come from @sharkord/ui) */
const menuItemClass =
  "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:pointer-events-none";

export { findCard, menuItemClass };
