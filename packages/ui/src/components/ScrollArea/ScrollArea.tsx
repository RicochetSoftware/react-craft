import * as React from 'react';
import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx, u } from '../../utils';
import './ScrollArea.css';
import { useUiSound } from '../../theme/ThemeProvider';

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Height in WoW UI units (or any CSS length). */
  height?: number | string;
  maxHeight?: number | string;
  /** Show a horizontal bar too. */
  horizontal?: boolean;
  /** Hide the up/down buttons and show only the track and knob. */
  hideButtons?: boolean;
  /** Pixels per arrow click; default half the viewport, like UIPanelScrollFrame. */
  scrollStep?: number;
  /** Props for the scrolling viewport element. */
  viewportProps?: React.HTMLAttributes<HTMLDivElement>;
  sx?: SxProps;
}

/**
 * A scrolling region with WoW's UIPanelScrollBarTemplate: up/down buttons
 * (UI-ScrollBar-ScrollUpButton / ScrollDownButton) and the square knob.
 */
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { height, maxHeight, horizontal, hideButtons, scrollStep, viewportProps, className, style, sx, children, ...rest },
  ref,
) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const play = useUiSound();
  const scroll = (dir: 1 | -1) => {
    const el = viewport.current;
    if (!el) return;
    el.scrollBy({ top: dir * (scrollStep ?? el.clientHeight / 2), behavior: 'smooth' });
  };
  // the buttons repeat while held, like WoW's
  const hold = React.useRef<ReturnType<typeof setInterval>>(undefined);
  const start = (dir: 1 | -1) => {
    play('UChatScrollButton'); // UIPanelScrollUp/DownButton OnClick
    scroll(dir);
    clearInterval(hold.current);
    hold.current = setInterval(() => scroll(dir), 180);
  };
  const stop = () => clearInterval(hold.current);
  React.useEffect(() => stop, []);

  return (
    <BaseScrollArea.Root
      ref={ref}
      className={cx('rc-scroll-area', hideButtons && 'rc-scroll-area--no-buttons', className)}
      style={sxToStyle(sx, { height: u(height), maxHeight: u(maxHeight), ...style })}
      {...rest}
    >
      <BaseScrollArea.Viewport ref={viewport} className="rc-scroll-area__viewport" {...viewportProps}>
        <BaseScrollArea.Content className="rc-scroll-area__content">{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <div className="rc-scroll-area__gutter">
        {!hideButtons && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Scroll up"
            className="rc-scroll-area__button rc-scroll-area__button--up"
            onPointerDown={() => start(-1)}
            onPointerUp={stop}
            onPointerLeave={stop}
          />
        )}
        <BaseScrollArea.Scrollbar orientation="vertical" className="rc-scroll-area__track" keepMounted>
          <BaseScrollArea.Thumb className="rc-scroll-area__thumb" />
        </BaseScrollArea.Scrollbar>
        {!hideButtons && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Scroll down"
            className="rc-scroll-area__button rc-scroll-area__button--down"
            onPointerDown={() => start(1)}
            onPointerUp={stop}
            onPointerLeave={stop}
          />
        )}
      </div>
      {horizontal && (
        <BaseScrollArea.Scrollbar orientation="horizontal" className="rc-scroll-area__track rc-scroll-area__track--h">
          <BaseScrollArea.Thumb className="rc-scroll-area__thumb" />
        </BaseScrollArea.Scrollbar>
      )}
    </BaseScrollArea.Root>
  );
});
