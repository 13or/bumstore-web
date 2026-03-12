export interface UserModel {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  address?: string;
  phone: string;
  title?: string;
  bio?: string;
  facebook_url?: string;
  instagram_url?: string;
  linkedin_url?: string;
  twitter_url?: string;
  youtube_url?: string;
  idnat?: string;
  rccm?: string;
  impot?: string;
  enabled?: boolean;
  notLocked?: boolean;
  usingMfa?: boolean;
  imageUrl?: string;
  createdAt?: Date;
  roleName: string;
  permissions: string;
  accountName: string;
}
