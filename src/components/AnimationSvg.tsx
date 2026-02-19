interface AnimationSvgProps {
  id: string;
  name: string;
  label: string;
  styles?: React.CSSProperties;
}

const AnimationSvg = ({ id, name, label, styles }: AnimationSvgProps) => {
  return (
    <object
      id={id}
      type="image/svg+xml"
      data={`/${name}.svg`}
      aria-label={label}
      style={styles}
      className="cursor-pointer"
    />
  );
};

export default AnimationSvg;
