interface ButtonProps {
  onClick: () => void;
  value: string;
  type?: 'primary' | 'secondary';
}

const Button = ({ onClick, value, type = 'primary' }: ButtonProps) => {
  return (
    <button
      type="button"
      className={`bg-(--btn-${type}-bg) duration-200 transition-colors px-6 py-2 text-size align-middlerounded-3xl font-semibold hover:bg-(--btn-${type}-bg-hover)`}
      onClick={onClick}
    >
      {value}
    </button>
  );
};

export default Button;
