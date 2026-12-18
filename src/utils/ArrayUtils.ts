export function cycleState<T>(possibilities: T[], currentState: T) {
  const { length } = possibilities;
  const index = possibilities.findIndex(
    (current: T) => current === currentState
  );
  //Trick for cycling - nice and clean: The first item will be taken from the beginning of the array after the last item
  return possibilities[(index + 1) % length];
}

export function cycleIndex(
  possibilitiesLength: number,
  currentIndex: number,
  direction: "up" | "down" = "down"
) {
  if (possibilitiesLength === 0) return -1;

  const step = direction === "up" ? -1 : 1;
  return (currentIndex + step + possibilitiesLength) % possibilitiesLength;
}
