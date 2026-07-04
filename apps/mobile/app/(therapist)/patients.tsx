import { Redirect } from 'expo-router';

/** Legacy route: /(therapist)/patients → patients tab */
export default function TherapistPatientsRedirect() {
  return <Redirect href="/(therapist)/(tabs)/patients" />;
}
