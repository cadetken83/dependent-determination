import { useNavigation } from '../context/NavigationContext';

export function HomeLink() {
  const { goHome } = useNavigation();
  return (
    <button type="button" className="home-link" onClick={goHome}>
      Home
    </button>
  );
}
