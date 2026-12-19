/** GET /profile response data. */
export type Profile = {
  id: string;
  fullName: string;
  headline: string;
  biography: string | null;
  location: string | null;
  email: string | null;
  profileImage: { url: string; altText: string | null } | null;
  socialLinks: { github: string | null; linkedin: string | null; website: string | null };
};
