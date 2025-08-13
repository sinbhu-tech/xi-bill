import { useUser } from '../../context/UserContext';

/**
 * A custom hook to get the clientId for the currently authenticated user.
 * This should be used on all protected pages to ensure actions and data
 * are scoped to the correct client.
 */
export const useClientData = () => {
  const { user } = useUser();

  // The 'user' object from UserContext contains the client data
  // associated with the logged-in employee.
  const clientId = user?.client?.id;

  return {
    // Return null if the user or client data hasn't loaded yet.
    clientId: clientId || null,
  };
};