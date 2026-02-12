interface SectionDividerProps {
  type: 'light' | 'dark';
}

const SectionDivider = ({ type }: SectionDividerProps) => (
  <svg
    viewBox="0 0 1440 80"
    preserveAspectRatio="none"
    className="w-full h-12 block"
    style={{
      backgroundColor:
        type === 'light' ? 'var(--bg-default)' : 'var(--bg-secondary)',
    }}
  >
    <path
      d="M0,60 Q720,0 1440,60 L1440,0 L0,0 Z"
      fill={type === 'light' ? 'var(--bg-secondary)' : 'var(--bg-default)'}
    />
  </svg>
);

export default SectionDivider;
