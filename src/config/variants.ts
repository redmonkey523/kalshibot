export type HeadlineVariant = 'mission' | 'edge';
export type CtaVariant = 'preorder' | 'reserve';
export type SocialProofVariant = 'testimonials' | 'metrics';

export interface VariantConfig {
  headline: HeadlineVariant;
  primaryCta: CtaVariant;
  countdownEnabled: boolean;
  socialProof: SocialProofVariant;
}

export const variants: VariantConfig = {
  headline: 'mission',
  primaryCta: 'preorder',
  countdownEnabled: true,
  socialProof: 'testimonials'
};

export function getHeadlineCopy(variant: HeadlineVariant) {
  return variant === 'edge'
    ? 'Beat the wave with Calshi Bot'
    : 'See the market before the market moves.';
}

export function getCtaCopy(variant: CtaVariant) {
  return variant === 'reserve' ? 'Reserve your spot' : 'Preorder Founders Pass';
}

export function getSocialProofTitle(variant: SocialProofVariant) {
  return variant === 'metrics' ? 'Calshi Bot in numbers' : 'What early testers share';
}
