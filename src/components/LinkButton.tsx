import Link from 'next/link';

interface LinkButton {
  href: string;
  value: string;
}

const LinkButton = ({ href, value }: LinkButton) => {
  return (
    <Link
      className="bg-(--btn-secondary-bg) duration-200 transition-colors px-6 py-2 text-size rounded-3xl font-semibold hover:bg-(--btn-secondary-bg-hover)"
      href={href}
    >
      {value}
    </Link>
  );
};

export default LinkButton;
