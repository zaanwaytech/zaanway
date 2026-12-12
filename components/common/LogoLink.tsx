import Image from "next/image";
import Link from "next/link";

export default function LogoLink({ className }: { className: string }) {
  return (
    <Link
      href="/"
      className={`relative block aspect-[474/110] w-[88px] min-w-0 overflow-hidden sm:w-28 ${className}`}
      aria-label="Fixvil Home"
    >
      {/* Frame the artwork inside the transparent 795 x 314 canvas. */}
      <Image
        src="/logo/fixvil-navbar.png"
        alt="Fixvil"
        width={795}
        height={314}
        unoptimized
        className="absolute -left-[31.65%] -top-[118%] w-[167.72%] max-w-none"
      />
    </Link>
  );
}
