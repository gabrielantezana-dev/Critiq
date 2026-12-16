import { redirect } from "next/navigation";

export default function PhoneVerificationPage() {
  redirect("/signup/confirmed");
}
