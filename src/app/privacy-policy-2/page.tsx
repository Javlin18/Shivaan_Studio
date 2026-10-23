import type { Metadata } from 'next';
import PrivacyPolicyView from '@/components/PrivacyPolicyView';

export const metadata: Metadata = {
  title: "Privacy Policy | Shivaan Studio",
  description: "Official Privacy Policy for Classic Trading and Shivaan Studio.",
};

export default function PrivacyPolicy2Page() {
  return <PrivacyPolicyView />;
}
