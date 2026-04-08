import Logo from '../Logo';
import NavBar from '../NavBar';

const Header = () => {
  return (
    <header className="sticky bg-white top-0 z-50 w-full items-center sm:bg-transparent">
      <div className="px-6 sm:pt-4 pt-2 flex w-full items-center justify-between">
        <Logo />
        <NavBar />
      </div>
    </header>
  );
};

export default Header;
