import { useOutletContext } from 'react-router-dom'

// The profile sections share one loaded profile (set up in ProfileLayout).
// Usage: const { profile, setProfile } = useProfile()
export function useProfile() {
  return useOutletContext()
}