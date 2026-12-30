// Poza de profil, sau prima litera a numelui cand utilizatorul nu are poza.
export default function Avatar({ user, size = 'small' }) {
  const className = `avatar avatar-${size}`;
  if (user.profilePicture) {
    return <img className={className} src={user.profilePicture} alt="" />;
  }
  return (
    <span className={className} aria-hidden="true">
      {user.fullName.charAt(0).toUpperCase()}
    </span>
  );
}
