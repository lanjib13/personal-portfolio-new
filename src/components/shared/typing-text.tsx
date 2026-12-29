'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TypingTextProps {
  text: string;
  speed?: number;
  loop?: boolean;
  startImmediately?: boolean;
  replayOnView?: boolean;
  className?: string;
  lineClassNames?: string[];
}

function renderLines(content: string, showCursor: boolean, lineClassNames?: string[]) {
  const lines = content.split(/\r?\n/);
  return lines.map((line, idx) => {
    const isLast = idx === lines.length - 1;
    return (
      <span key={idx} className={cn('block', lineClassNames?.[idx])}>
        {line || '\u00A0'}
        {isLast && showCursor ? (
          <span
            aria-hidden="true"
            className="animate-typing-caret ml-1 inline-block h-[0.82em] w-[0.07em] bg-accent align-[-0.06em]"
          />
        ) : null}
      </span>
    );
  });
}

export function TypingText({
  text,
  speed = 48,
  loop = false,
  startImmediately = false,
  replayOnView = true,
  className,
  lineClassNames,
}: TypingTextProps) {
  const containerRef = React.useRef<HTMLSpanElement>(null);
  const [inView, setInView] = React.useState(startImmediately);
  const [count, setCount] = React.useState(0);
  const [phase, setPhase] = React.useState<'typing' | 'pause' | 'deleting'>('typing');

  React.useEffect(() => {
    if (startImmediately) {
      setInView(true);
      return;
    }

    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            if (!replayOnView) {
              observer.disconnect();
            }
          } else if (replayOnView) {
            setInView(false);
            setCount(0);
            setPhase('typing');
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [replayOnView, startImmediately]);

  React.useEffect(() => {
    if (!inView || !text) return;

    let timer: ReturnType<typeof setTimeout>;

    if (phase === 'typing') {
      if (count < text.length) {
        const nextChar = text[count];
        timer = setTimeout(
          () => {
            setCount((prev) => prev + 1);
          },
          nextChar === '\n' ? 40 : speed
        );
      } else if (loop) {
        timer = setTimeout(() => {
          setPhase('pause');
        }, 2600);
      }
    } else if (phase === 'pause') {
      timer = setTimeout(() => {
        setPhase('deleting');
      }, 100);
    } else if (phase === 'deleting') {
      if (count > 0) {
        timer = setTimeout(
          () => {
            setCount((prev) => prev - 1);
          },
          Math.max(20, Math.round(speed * 0.55))
        );
      } else {
        timer = setTimeout(() => {
          setPhase('typing');
        }, 450);
      }
    }

    return () => clearTimeout(timer);
  }, [count, inView, loop, phase, speed, text]);

  const displayed = text.slice(0, count);
  const fullLines = text.split(/\r?\n/);

  return (
    <span
      ref={containerRef}
      aria-label={text.replace(/\r?\n/g, ' ')}
      className={cn('relative inline-block max-w-full align-top', className)}
    >
      {/* Spacer tak terlihat agar ukuran heading stabil tanpa layout shift */}
      <span aria-hidden="true" className="invisible block select-none">
        {fullLines.map((line, idx) => (
          <span key={idx} className={cn('block', lineClassNames?.[idx])}>
            {line || '\u00A0'}
            {idx === fullLines.length - 1 ? (
              <span className="ml-1 inline-block h-[0.82em] w-[0.07em] align-[-0.06em]" />
            ) : null}
          </span>
        ))}
      </span>

      <span aria-hidden="true" className="absolute inset-0 block">
        {renderLines(displayed, inView, lineClassNames)}
      </span>
    </span>
  );
}
