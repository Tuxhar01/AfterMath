interface BrandMarkProps {
  size?: number;
  /** Surface tone behind the mark: 'dark' uses Electric Lime #C4F56A, 'light' uses Deep Pine #092B25. */
  tone?: 'dark' | 'light' | 'current';
}

const REWIND_MONOGRAM_PATH =
  'M51 1L33 16 48 29C17 32 20 75 49 75C82 75 82 31 52 26V6Q68 7 77 15V9Q77 3 83 3H93Q99 3 99 10V91Q99 98 92 98H83Q77 98 77 91V88C48 113 1 94 1 51Q1 9 51 1Z';

export function BrandMark({ size = 24, tone = 'dark' }: BrandMarkProps) {
  const fill =
    tone === 'dark' ? '#C4F56A' : tone === 'light' ? '#092B25' : 'currentColor';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path fill={fill} fillRule="evenodd" d={REWIND_MONOGRAM_PATH} />
    </svg>
  );
}
