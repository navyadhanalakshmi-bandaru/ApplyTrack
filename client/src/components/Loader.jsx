export default function Loader({ fullScreen = false, label = 'Loading' }) {
  return (
    <div className={fullScreen ? 'loader loader-full' : 'loader'} role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}
