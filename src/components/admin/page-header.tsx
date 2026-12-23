"use client";

import { useEffect } from "react";
import Link from "next/link";
import Icon from "@/components/admin/icons";

export default function PageHeader({
  title,
  lead,
  back,
  actions,
}: {
  title: string;
  lead?: string;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} | Αργατία`;
  }, [title]);

  return (
    <div className="mb-7">
      {back && (
        <Link href={back.href} className="adm-back">
          <Icon name="back" size={18} />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="adm-title">{title}</h1>
          {lead && <p className="adm-lead">{lead}</p>}
        </div>
        {actions}
      </div>
    </div>
  );
}
