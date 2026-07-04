import { CommunityHub } from '../../../components/community/CommunityHub';

export default function TherapistCommunityScreen() {
  return (
    <CommunityHub
      communityType="therapist"
      title="Terapist Topluluğu"
      subtitle="Profesyonel tartışma ve klinik paylaşım"
      detailRoute="/(therapist)/community-post"
    />
  );
}
