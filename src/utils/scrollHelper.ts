import React from 'react';

/**
 * Universal Scroll Helper for Chronicles of Aetheria
 * Ensures Desktop Mouse Wheel, Trackpad, and Mobile Touch scrolling
 * function flawlessly across all modals, drawers, panels, and gameplay containers.
 */

export function handleModalWheel(e: React.WheelEvent<HTMLElement>) {
  const target = e.target as HTMLElement | null;
  if (!target) return;

  // 1. Check if target or any ancestor within currentTarget is a scrollable container
  let current: HTMLElement | null = target;
  let scrollContainer: HTMLElement | null = null;

  while (current && current !== e.currentTarget) {
    const style = window.getComputedStyle(current);
    const hasScrollStyle = style.overflowY === 'auto' || style.overflowY === 'scroll';
    const canScroll = current.scrollHeight > current.clientHeight;

    if (hasScrollStyle && canScroll) {
      scrollContainer = current;
      break;
    }
    current = current.parentElement;
  }

  // If cursor is directly inside a scroll container
  if (scrollContainer) {
    const atTop = scrollContainer.scrollTop <= 0 && e.deltaY < 0;
    const atBottom = Math.ceil(scrollContainer.scrollTop + scrollContainer.clientHeight) >= scrollContainer.scrollHeight && e.deltaY > 0;
    
    // If not at the boundary, let browser scroll naturally
    if (!atTop && !atBottom) {
      return;
    }
    // At boundary: do not unexpectedly scroll unrelated containers
    return;
  }

  // 2. Cursor is hovering over non-scrollable area (header, border, buttons, empty space)
  // Check if there is a local scroll container within the nearest column/panel first
  const panel = target.closest('[class*="col-span"], .pixel-box-wood, .pixel-box-parchment, [class*="rounded"]');
  const localScroll = panel?.querySelector(
    '[class*="overflow-y-auto"], .touch-scroll'
  ) as HTMLElement | null;

  if (localScroll && localScroll.scrollHeight > localScroll.clientHeight) {
    localScroll.scrollTop += e.deltaY;
    return;
  }

  // 3. Fallback to primary scroll container in the modal
  const primaryScroll = e.currentTarget.querySelector(
    '[class*="overflow-y-auto"], .touch-scroll'
  ) as HTMLElement | null;

  if (primaryScroll && primaryScroll.scrollHeight > primaryScroll.clientHeight) {
    primaryScroll.scrollTop += e.deltaY;
    return;
  }

  // 4. If currentTarget itself is scrollable (e.g. outer backdrop on small screens)
  if (e.currentTarget.scrollHeight > e.currentTarget.clientHeight) {
    e.currentTarget.scrollTop += e.deltaY;
  }
}
