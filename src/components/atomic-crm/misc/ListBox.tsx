import { CornerDownLeft } from "lucide-react";
import type { ReactNode } from "react";

import { CommandGroup, CommandItem } from "@/components/ui/command";

const ListBox = ({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) => <CommandGroup heading={heading}>{children}</CommandGroup>;

const Item = ({
  value,
  onSelect,
  children,
}: {
  value: string;
  onSelect: () => void;
  children: ReactNode;
}) => (
  <CommandItem value={value} onSelect={onSelect} className="group">
    {children}
    <EnterCue />
  </CommandItem>
);

const Icon = ({ children }: { children: ReactNode }) => (
  <span aria-hidden="true" className="text-muted-foreground">
    {children}
  </span>
);

const Content = ({ children }: { children: ReactNode }) => (
  <div className="flex min-w-0 flex-col">{children}</div>
);

const Primary = ({ children }: { children: ReactNode }) => (
  <span className="truncate">{children}</span>
);

const Secondary = ({ children }: { children: ReactNode }) => (
  <span className="truncate text-xs text-muted-foreground">{children}</span>
);

const EnterCue = () => (
  <span
    aria-hidden="true"
    className="ml-auto flex items-center text-muted-foreground opacity-0 group-data-[selected=true]:opacity-100"
  >
    <CornerDownLeft className="size-3" />
  </span>
);

ListBox.Item = Item;
ListBox.Icon = Icon;
ListBox.Content = Content;
ListBox.Primary = Primary;
ListBox.Secondary = Secondary;

export { ListBox };
