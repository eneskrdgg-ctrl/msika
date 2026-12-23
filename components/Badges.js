export function Stars({ value = 0, size = 16 }) {
  const full = Math.round(value * 2) / 2;
  return (
    <span className="stars" aria-label={`${value.toFixed ? value.toFixed(1) : value} out of 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <defs><linearGradient id={`half${i}`}><stop offset="50%" stopColor="currentColor" /><stop offset="50%" stopColor="transparent" /></linearGradient></defs>
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z" fill={full >= i ? "currentColor" : full >= i - 0.5 ? `url(#half${i})` : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}
export function PhoneBadge() {
  return <span className="phone-ok" title="This member verified their phone number with WhatsApp"><span aria-hidden="true">✓</span> Phone verified</span>;
}
export function TrustedBadge() {
  return (
    <a className="trusted" href="/safety#badges" title="Msika has checked this seller's phone number and who they are (or their business). Tap to learn more.">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3Z" /></svg>
      Verified seller <span className="trusted-why">· what's this?</span>
    </a>
  );
}
