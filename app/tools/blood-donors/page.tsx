import { DonorDirectory } from '@/components/blood-donation/donor-directory';
import { ToolPage } from '@/components/tools/kit';

export default function BloodDonorsPage() {
  return (
    <ToolPage
      title="Blood donors"
      text="Pick a blood group and call someone at Southeast University who can donate now."
    >
      <DonorDirectory />
    </ToolPage>
  );
}
