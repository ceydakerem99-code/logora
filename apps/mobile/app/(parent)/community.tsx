import { CommunityHub } from '../../components/community/CommunityHub';

export default function ParentCommunityScreen() {
  return (
    <CommunityHub
      communityType="parent"
      title="Ebeveyn Topluluğu"
      subtitle="Destek, deneyim paylaşımı ve motivasyon"
      detailRoute="/(parent)/community-post"
    />
  );
}
