import { useState } from 'react';
import { Sprout } from 'lucide-react';
export function ProductImage({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const source = src.trim();
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === source;
  return source && !failed ? <img key={source} src={source} alt={alt} className={`product-photo ${className}`} loading={eager ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" width="600" height="600" onError={() => setFailedSource(source)}/> : <div className={`image-placeholder ${className}`} role="img" aria-label={`${alt} — ${source ? 'image unavailable' : 'photograph coming soon'}`}><Sprout strokeWidth={1} size={42}/><span>{source ? 'Image unavailable' : 'Photo coming soon'}</span></div>;
}
