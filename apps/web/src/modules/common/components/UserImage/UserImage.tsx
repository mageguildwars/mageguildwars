import { getImageUrl } from 'common/api';

type UserImageProps = {
  /** Value of an image field from the API: a link or a path of an uploaded file */
  address: string;
  alt: string;
  className?: string;
};

export function UserImage({ address, alt, className }: UserImageProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- any host is allowed, so the optimizer cannot be used
    <img
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
      src={getImageUrl(address)}
    />
  );
}
