import { AcceptInviteView } from "@/features/boards/components/accept-invite-view";

interface InvitePageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: InvitePageProps) {
  const { token } = await params;

  return <AcceptInviteView token={token} />;
}
