import type { ImgHTMLAttributes } from 'react'
import { fallbackSrc, srcSet, type ImageAsset } from '../data/images'

interface PictureProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'width' | 'height'> {
  asset: ImageAsset
  sizes: string
  priority?: boolean
  /** Sorgente alternativa per art direction (es. ritaglio verticale su mobile) */
  portrait?: { asset: ImageAsset; media: string; sizes?: string }
  pictureClassName?: string
}

export function Picture({
  asset,
  sizes,
  priority = false,
  portrait,
  pictureClassName,
  alt,
  ...rest
}: PictureProps) {
  return (
    <picture className={pictureClassName}>
      {portrait && (
        <>
          <source
            type="image/avif"
            media={portrait.media}
            srcSet={srcSet(portrait.asset, 'avif')}
            sizes={portrait.sizes ?? sizes}
            width={portrait.asset.width}
            height={portrait.asset.height}
          />
          <source
            type="image/webp"
            media={portrait.media}
            srcSet={srcSet(portrait.asset, 'webp')}
            sizes={portrait.sizes ?? sizes}
            width={portrait.asset.width}
            height={portrait.asset.height}
          />
        </>
      )}
      <source type="image/avif" srcSet={srcSet(asset, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(asset, 'webp')} sizes={sizes} />
      <img
        src={fallbackSrc(asset)}
        alt={alt ?? asset.alt}
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        {...rest}
      />
    </picture>
  )
}
