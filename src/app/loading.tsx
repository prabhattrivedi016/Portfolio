import Spinner from "@/components/ui/spinner";

/** Shown for any page that has no loading view of its own. */
export default function Loading() {
  return (
    <div
      role="status"
      className="grid min-h-dvh place-items-center text-[#0b5394]"
    >
      <Spinner className="size-12" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
