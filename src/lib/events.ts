"use client";

export const OPEN_SEARCH = "bp:open-search";
export const OPEN_MENU = "bp:open-menu";

export function openSearch() {
  window.dispatchEvent(new CustomEvent(OPEN_SEARCH));
}
export function openMenu() {
  window.dispatchEvent(new CustomEvent(OPEN_MENU));
}
