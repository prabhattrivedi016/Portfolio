import Image from "next/image";
import { LuUserRound } from "react-icons/lu";

/** Square photo of a person, or a dummy icon when there is no photo. */
export function UserPhoto({
  photo,
  name,
  className = "size-24 bg-[#e0ecf8] text-[#0b5394]",
}: {
  photo: string;
  name: string;
  className?: string;
}) {
  return (
    <span className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-xl ${className}`}>
      {photo ? (
        <Image
          src={photo}
          alt={`Photo of ${name}`}
          width={480}
          height={480}
          unoptimized
          loading="eager"
          className="size-full object-cover"
        />
      ) : (
        <LuUserRound aria-hidden="true" className="size-3/5" />
      )}
    </span>
  );
}
