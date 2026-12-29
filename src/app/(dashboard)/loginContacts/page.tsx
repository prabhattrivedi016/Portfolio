import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactManager } from "@/components/sections/contact-manager";
import { ContactsSkeleton } from "@/components/skeletons/table-skeleton";
import { requireSession } from "@/lib/session";
import { getSubMenu } from "@/services/navigation-service";
import { getPickList } from "@/services/pick-list-service";
import { getContacts } from "@/services/contact-service";

export const metadata: Metadata = {
  title: "Contacts",
  robots: { index: false, follow: false },
};

async function ContactsContent() {
  const { userId } = await requireSession();
  const [contacts, types, subMenu] = await Promise.all([
    getContacts(userId),
    getPickList("contactType"),
    getSubMenu(["loginContacts"]),
  ]);
  return (
    <ContactManager
      title={subMenu?.label ?? "Contacts"}
      initialContacts={contacts}
      types={types}
    />
  );
}

export default function Contacts() {
  return (
    <Suspense fallback={<ContactsSkeleton />}>
      <ContactsContent />
    </Suspense>
  );
}
