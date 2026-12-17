const PLAYBACK_MARGIN_PX = 64;

function isOnScreen(target: Element): boolean {
  const rect = target.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  return (
    rect.bottom > -PLAYBACK_MARGIN_PX &&
    rect.top < window.innerHeight + PLAYBACK_MARGIN_PX
  );
}

/** Stops a paint loop while the element is offscreen or the tab is hidden. */
export function bindOffscreenPlayback(
  target: Element,
  onPlayingChange: (playing: boolean) => void,
): () => void {
  let onScreen = isOnScreen(target);
  let pageVisible = !document.hidden;

  const emit = (): void => {
    onPlayingChange(onScreen && pageVisible);
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry?.isIntersecting ?? false;
      emit();
    },
    { rootMargin: `${PLAYBACK_MARGIN_PX}px` },
  );
  observer.observe(target);

  const onVisibility = (): void => {
    pageVisible = !document.hidden;
    emit();
  };
  document.addEventListener("visibilitychange", onVisibility);
  emit();

  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
