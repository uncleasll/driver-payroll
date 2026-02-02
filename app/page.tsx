import { redirect } from "next/navigation";

export default function Home() {
  // Redirect to upload page
  redirect("/upload");
}
