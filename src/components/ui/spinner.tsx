/** Rotating circle; takes the text colour of its parent. */
const Spinner = ({ className = "size-5" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:[animation-duration:3s] ${className}`}
  />
);

export default Spinner;
