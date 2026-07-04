import type { DisorderType } from '@logora/shared/types/database';
import {
  buildPatientListItem,
  buildChildAnalytics,
  type PatientListItem,
} from '@logora/shared/analytics';
import { generateDemoSessions, generateDemoSnapshot } from './demoData';

const DEMO_NAMES = [
  { child: 'Deniz Yılmaz', parent: 'Ayşe Yılmaz', age: 8, disorder: 'articulation' as DisorderType },
  { child: 'Ece Demir', parent: 'Mehmet Demir', age: 6, disorder: 'phonological' as DisorderType },
  { child: 'Can Arslan', parent: 'Zeynep Arslan', age: 10, disorder: 'stuttering' as DisorderType },
];

let demoCounter = 0;

export function createDemoPatient(existingCount = 0): {
  patient: PatientListItem;
  childId: string;
  sessions: ReturnType<typeof generateDemoSessions>;
} {
  demoCounter += 1;
  const pick = DEMO_NAMES[(existingCount + demoCounter) % DEMO_NAMES.length];
  const childId = `demo-test-${Date.now()}-${demoCounter}`;
  const linkId = `demo-link-${demoCounter}`;
  const patientId = `demo-parent-${demoCounter}`;
  const sessions = generateDemoSessions(childId, pick.disorder);
  const snapshot = generateDemoSnapshot(childId);

  const patient = buildPatientListItem({
    linkId,
    patientId,
    childId,
    childName: pick.child,
    parentName: pick.parent,
    age: pick.age,
    disorder: pick.disorder,
    sessions,
    snapshot,
  });

  return { patient, childId, sessions };
}

export function buildDemoChildAnalytics(
  childId: string,
  childName: string,
  age: number,
  disorder: DisorderType,
  sessions: ReturnType<typeof generateDemoSessions>,
) {
  return buildChildAnalytics({
    childId,
    childName,
    age,
    disorder,
    sessions,
    voiceRecords: [],
    snapshot: generateDemoSnapshot(childId),
  });
}
