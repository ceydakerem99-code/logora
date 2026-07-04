import { Redirect } from 'expo-router';

export default function ParentDashboardRedirect() {
  return <Redirect href="/(parent)/children" />;
}
