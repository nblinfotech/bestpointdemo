"use client";

export const OPEN_SEARCH = "bp:open-search";
export const OPEN_MENU = "bp:open-menu";

export const SHOW_HEADER = "bp:show-header";

/** Bring the auto-hiding header back, e.g. so the cart icon is visible. */
export function showHeader() {
  window.dispatchEvent(new CustomEvent(SHOW_HEADER));
}
export function openSearch() {
  window.dispatchEvent(new CustomEvent(OPEN_SEARCH));
}
export function openMenu() {
  window.dispatchEvent(new CustomEvent(OPEN_MENU));
}
