/** Focuses an element once the pending render has put it on the page. */
export const focusSoon = (id: string) => {
  requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.focus()));
};

export const menuButtonId = (id: string) => `menu-button-${id}`;
