import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react'

import {
  getAccountStatusMeta,
  getVerificationMeta,
  type VerificationKind,
} from '@/features/admin/utils/userDisplay'

export function UserStatusBadge({ status }: { status: string }) {
  const meta = getAccountStatusMeta(status)
  return (
    <span className={`admu-badge admu-badge--${meta.kind}`}>
      <span className="admu-badge__dot" aria-hidden="true" />
      {meta.label}
    </span>
  )
}

const VERIFICATION_ICONS: Record<VerificationKind, typeof Shield> = {
  verified: ShieldCheck,
  unverified: Shield,
  pending: ShieldAlert,
  revision: ShieldAlert,
  rejected: ShieldAlert,
  unknown: ShieldAlert,
  not_applicable: Shield,
}

export function UserVerification({
  role,
  fundraiserStatus,
}: {
  role: string
  fundraiserStatus: string
}) {
  const meta = getVerificationMeta(role, fundraiserStatus)

  if (meta.kind === 'not_applicable') {
    return (
      <span className="admu-verification admu-verification--none" aria-label="Tidak berlaku">
        -
      </span>
    )
  }

  const Icon = VERIFICATION_ICONS[meta.kind]
  return (
    <span className={`admu-verification admu-verification--${meta.kind}`}>
      <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  )
}
