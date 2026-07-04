import { Redirect } from 'expo-router';

/** Default therapist entry — opens the patients tab. */
export default function TherapistIndex() {
  return <Redirect href="/(therapist)/(tabs)/patients" />;
}
