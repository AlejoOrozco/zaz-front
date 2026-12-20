const PLAYBACK_MARGIN_PX = 64;

export function bindOffscreenPlayback(
  target: Element,
  onPlayingChange: (playing: boolean) => void,
): () => void {
  let onScreen = true;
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
