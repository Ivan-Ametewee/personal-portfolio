import type { Mapper } from '../../common/mapping/serialize.js';
import type { Profile } from '../../generated/prisma/client.js';

export interface PublicProfileDto {
  id: string;
  fullName: string;
  headline: string;
  biography: string | null;
  location: string | null;
  email: string | null;
  profileImage: { url: string; altText: string | null } | null;
  socialLinks: { github: string | null; linkedin: string | null; website: string | null };
}

/** Public profile fields only; timestamps and any future admin fields are omitted. */
export const toPublicProfileDto: Mapper<Profile, PublicProfileDto> = (profile) => ({
  id: profile.id,
  fullName: profile.fullName,
  headline: profile.headline,
  biography: profile.biography,
  location: profile.location,
  email: profile.email,
  // Profile images are linked to media assets in a later phase.
  profileImage: null,
  socialLinks: {
    github: profile.githubUrl,
    linkedin: profile.linkedinUrl,
    website: profile.websiteUrl,
  },
});
