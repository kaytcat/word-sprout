interface AnimationSvgProps {
  id: string;
  dataTestId?: string;
  name: string;
  label: string;
  styles?: React.CSSProperties;
}

const AnimationSvg = ({
  id,
  dataTestId,
  name,
  label,
  styles,
}: AnimationSvgProps) => {
  return (
    <object
      id={id}
      data-testid={dataTestId}
      role="img"
      type="image/svg+xml"
      data={`/${name}.svg`}
      aria-label={label}
      style={styles}
      className="cursor-pointer"
    />
  );
};

export default AnimationSvg;
