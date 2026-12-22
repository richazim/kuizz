import { ContextMenu } from "@radix-ui/themes";

export default function ContextMenuItem({ title, onClickFunction}: { title: string, onClickFunction: () => void }) {
  return (
    <ContextMenu.Item
      onClick={onClickFunction}
    >
      {title}
    </ContextMenu.Item>
  )
}
