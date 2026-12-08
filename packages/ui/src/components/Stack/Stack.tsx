import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { spacing } from '../../utils';

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  /** Gap in 8-unit steps, or any CSS length. */
  spacing?: number | string;
  alignItems?: React.CSSProperties['alignItems'];
  justifyContent?: React.CSSProperties['justifyContent'];
  flexWrap?: React.CSSProperties['flexWrap'];
  /** Element placed between children. */
  divider?: React.ReactNode;
  useFlexGap?: boolean;
  component?: React.ElementType;
  sx?: SxProps;
}

export const Stack = React.forwardRef<HTMLDivElement, StackProps>(function Stack(
  {
    direction = 'column',
    spacing: gap = 0,
    alignItems,
    justifyContent,
    flexWrap,
    divider,
    useFlexGap: _useFlexGap,
    component: Comp = 'div',
    sx,
    style,
    children,
    ...rest
  },
  ref,
) {
  let content = children;
  if (divider) {
    const items = React.Children.toArray(children).filter(Boolean);
    content = items.flatMap((c, i) =>
      i === 0 ? [c] : [React.isValidElement(divider) ? React.cloneElement(divider, { key: `d${i}` }) : divider, c],
    );
  }
  return (
    <Comp
      ref={ref}
      style={sxToStyle(sx, {
        display: 'flex',
        flexDirection: direction,
        gap: spacing(gap),
        alignItems,
        justifyContent,
        flexWrap,
        ...style,
      })}
      {...rest}
    >
      {content}
    </Comp>
  );
});
