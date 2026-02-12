interface AnimationSvgProps {
  id: string;
  name: string;
  label: string;
  styles?: React.CSSProperties;
}

const AnimationSvg = ({ id, name, label, styles }: AnimationSvgProps) => {
  return (
    <div className="relative flex-1 min-h-0">
      <object
        id={id}
        type="image/svg+xml"
        data={`/${name}.svg`}
        aria-label={label}
        style={styles}
        className="cursor-pointer"
      />
    </div>
  );
};

export default AnimationSvg;
