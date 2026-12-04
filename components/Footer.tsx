import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/assets/logo.png";
import { hasPosts } from "@/lib/blog";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <div className="flex flex-col items-center gap-6 bg-black text-white px-8 py-12 md:flex-row md:justify-between md:px-20 xl:px-44 print:hidden">
      <Image src={Logo} alt="MusiOS" className="h-10 w-10 cursor-pointer" />
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-300/85">
        {hasPosts() && (
          <Link href="/blog" className="hover:text-white">
            Blog
          </Link>
        )}
        <Link href="/free-resources" className="hover:text-white">
          Free resources
        </Link>
        <Link href="/lesson-schedule-planner" className="hover:text-white">
          Lesson schedule planner
        </Link>
        <Link href="/studio-policy-template" className="hover:text-white">
          Studio policy template
        </Link>
        <Link href="/support" className="hover:text-white">
          Support
        </Link>
        <Link href="/privacy" className="hover:text-white">
          Privacy
        </Link>
        <Link href="/terms" className="hover:text-white">
          Terms
        </Link>
        <Link href="/dpa" className="hover:text-white">
          Data processing
        </Link>
      </div>
      <div className="text-sm text-gray-300/85">
        © {year} Perkins Consult ApS. All rights reserved.
      </div>
    </div>
  );
};

export default Footer;
