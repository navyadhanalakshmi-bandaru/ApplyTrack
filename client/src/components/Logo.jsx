import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo-light' : ''}`}>
      <img src={logo} alt="" width="30" height="30" />
      <span>ApplyTrack</span>
    </Link>
  );
}
