import { redirect } from "next/navigation";

// State counselling now lives on the exam landing page (state picker → state page).
export default async function StateCounsellingRedirect({ params }: { params: Promise<{ exam: string }> }) {
  redirect(`/${(await params).exam}`);
}
