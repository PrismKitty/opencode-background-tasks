import type { Plugin } from '@opencode/plugin/tui';
import type { JSX } from '@opentui/solid';
import { Index, Show, type Accessor } from 'solid-js';

interface SidebarCardProps {
  context: Plugin.Context;
  children: JSX.Element;
}

interface HalfRowEdgeProps {
  context: Plugin.Context;
  glyph: '▄' | '▀';
}

interface RowDividerProps {
  context: Plugin.Context;
}

interface DividedRowsProps<Item> {
  context: Plugin.Context;
  items: readonly Item[];
  children: (item: Accessor<Item>) => JSX.Element;
}

const halfBlockBorder = (glyph: string) => ({
  topLeft: glyph,
  topRight: glyph,
  bottomLeft: glyph,
  bottomRight: glyph,
  horizontal: glyph,
  vertical: ' ',
  topT: glyph,
  bottomT: glyph,
  leftT: glyph,
  rightT: glyph,
  cross: glyph,
});

/**
 * A terminal row is about twice as tall as a column is wide, so the card's top and bottom padding is
 * half a row, drawn with a half block in the card's colour to match the one column at its sides
 */
const HalfRowEdge = (props: HalfRowEdgeProps) => (
  <box
    height={1}
    border={['top']}
    customBorderChars={halfBlockBorder(props.glyph)}
    borderColor={props.context.theme.background.raised.high}
  />
);

const RowDivider = (props: RowDividerProps) => (
  <box height={1} border={['top']} borderColor={props.context.theme.border.base} />
);

export const SidebarCard = (props: SidebarCardProps) => (
  <box flexDirection="column">
    <HalfRowEdge context={props.context} glyph="▄" />
    <box
      flexDirection="column"
      backgroundColor={props.context.theme.background.raised.high}
      paddingLeft={1}
      paddingRight={1}
    >
      {props.children}
    </box>
    <HalfRowEdge context={props.context} glyph="▀" />
  </box>
);

export const DividedRows = <Item,>(props: DividedRowsProps<Item>) => (
  <Index each={props.items}>
    {(item, index) => (
      <>
        <Show when={index > 0}>
          <RowDivider context={props.context} />
        </Show>
        {props.children(item)}
      </>
    )}
  </Index>
);
