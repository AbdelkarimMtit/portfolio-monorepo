export function ClickableDiv({ onOpen }: { onOpen: () => void }) {
  return <div onClick={onOpen}>Open</div>;
}
