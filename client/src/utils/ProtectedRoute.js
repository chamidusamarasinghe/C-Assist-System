import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, user }) {
  if (!user || !user.token) return <Navigate to="/" />;
  return children;
}
