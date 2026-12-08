import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';

export interface BoxOwnProps {
  sx?: SxProps;
}

export type BoxProps<E extends React.ElementType = 'div'> = BoxOwnProps & {
  component?: E;
} & Omit<React.ComponentPropsWithRef<E>, keyof BoxOwnProps | 'component'>;

function BoxImpl({ component, sx, style, ...rest }: BoxProps<React.ElementType>, ref: React.Ref<unknown>) {
  const Comp = component ?? 'div';
  return <Comp ref={ref} style={sxToStyle(sx, style)} {...rest} />;
}

/** MUI `Box`: a div with `sx` and a polymorphic `component`. */
export const Box = React.forwardRef(BoxImpl) as <E extends React.ElementType = 'div'>(
  props: BoxProps<E>,
) => React.ReactElement | null;
